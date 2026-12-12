'use strict';

const VERSION = 'v2';
const SHELL = 'amrihek-shell-' + VERSION;
const DATA = 'amrihek-data';
const FONTS = 'amrihek-fonts';
const STATE = 'amrihek-state';
const SHELL_FILES = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('amrihek-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  // Data promo: jaringan dulu supaya selalu terbaru, cadangan dari cache saat offline.
  if (url.origin === location.origin && url.pathname.endsWith('/data/promos.json')) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(DATA).then((c) => c.put('promos.json', copy)); }
        return res;
      }).catch(() => caches.open(DATA).then((c) => c.match('promos.json')).then((r) => r || Response.error()))
    );
    return;
  }

  // Font: pakai cache, perbarui diam-diam.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then((res) => { if (res.ok || res.type === 'opaque') c.put(e.request, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // Cangkang aplikasi: jaringan dulu supaya pembaruan langsung terpakai, cache saat offline.
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(async () => {
        const hit = await caches.match(e.request, { ignoreSearch: true });
        if (hit) return hit;
        if (e.request.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      })
    );
  }
});

/* Pemeriksaan latar belakang (Chrome, aplikasi terpasang) */
async function readState() {
  const c = await caches.open(STATE);
  const r = await c.match('state.json');
  return r ? r.json() : { muted: [], saved: [], seen: [] };
}
async function readNotified() {
  const c = await caches.open(STATE);
  const r = await c.match('notified.json');
  return r ? r.json() : { ids: [], soon: {} };
}
async function writeNotified(n) {
  const c = await caches.open(STATE);
  await c.put('notified.json', new Response(JSON.stringify(n), { headers: { 'content-type': 'application/json' } }));
}
function daysLeft(iso) {
  if (!iso) return null;
  return Math.ceil((new Date(iso + 'T23:59:59') - Date.now()) / 86400000) - 1;
}

async function checkPromos() {
  let data;
  try {
    const res = await fetch('data/promos.json', { cache: 'no-cache' });
    if (!res.ok) return;
    await (await caches.open(DATA)).put('promos.json', res.clone());
    data = await res.json();
  } catch { return; }

  const st = await readState();
  const n = await readNotified();
  const muted = new Set(st.muted || []);
  const known = new Set([...st.seen, ...n.ids]);
  const fresh = data.promos.filter((p) => !known.has(p.id) && !muted.has(p.app));
  if (fresh.length) {
    const apps = [...new Set(fresh.map((p) => p.app))].slice(0, 3).join(', ');
    await self.registration.showNotification(`${fresh.length} promo baru di papan`, {
      body: fresh.length === 1 ? `${fresh[0].app}: ${fresh[0].title}` : `Dari ${apps}`,
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'new-promos', data: { url: './#papan' },
    });
    n.ids.push(...fresh.map((p) => p.id));
  }

  const today = new Date().toISOString().slice(0, 10);
  const saved = new Set(st.saved);
  for (const p of data.promos) {
    const d = daysLeft(p.validUntil);
    if (!saved.has(p.id) || d === null || d < 0 || d > 3 || n.soon[p.id] === today) continue;
    await self.registration.showNotification(`${p.app}: ${d === 0 ? 'berakhir hari ini' : 'sisa ' + d + ' hari'}`, {
      body: p.title + (p.code ? ` · kode ${p.code}` : ''), icon: 'icons/icon-192.png', tag: 'soon-' + p.id, data: { url: './#pantau' },
    });
    n.soon[p.id] = today;
  }
  await writeNotified(n);
}

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'promo-check') e.waitUntil(checkPromos());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.registration.scope));
    if (open) { open.navigate(target); return open.focus(); }
    return self.clients.openWindow(target);
  }));
});
