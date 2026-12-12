'use strict';

const CAT = {
  pesawat: { code: 'PSW', label: 'Pesawat' },
  kereta: { code: 'KA', label: 'Kereta' },
  bus: { code: 'BUS', label: 'Bus' },
  makanan: { code: 'MKN', label: 'Makanan' },
};
const SOON_DAYS = 3;
// Kabar otomatis dilayani fungsi Vercel /api/feed. Salinan di GitHub Pages tidak punya server, jadi memakai alamat Vercel.
const API_BASE = location.hostname.endsWith('github.io') ? 'https://amrihek.vercel.app' : '';
const FEED_EVERY = 10 * 60 * 1000;
const LS = {
  custom: 'amrihek.custom',
  saved: 'amrihek.saved',
  muted: 'amrihek.muted',
  seen: 'amrihek.seen',
  theme: 'amrihek.theme',
  feedSeen: 'amrihek.feedSeen',
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const write = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); syncStateToSW(); };

const state = {
  data: null,
  error: null,
  cat: 'all',
  q: '',
  sort: 'expiry',
  showExpired: false,
  newIds: new Set(),
};

/* ---------- Tanggal ---------- */
const fmtDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
function daysLeft(iso) {
  if (!iso) return null;
  const end = new Date(iso + 'T23:59:59');
  return Math.ceil((end - Date.now()) / 86400000) - 1;
}
function statusOf(p) {
  const d = daysLeft(p.validUntil);
  if (d === null) return { key: 'unknown', text: 'Cek periode di aplikasi', cls: 'status--off' };
  if (d < 0) return { key: 'expired', text: 'Sudah berakhir', cls: 'status--off' };
  if (d === 0) return { key: 'soon', text: 'Berakhir hari ini', cls: 'status--soon' };
  if (d <= SOON_DAYS) return { key: 'soon', text: `Sisa ${d} hari`, cls: 'status--soon' };
  return { key: 'active', text: 'Berlaku', cls: '' };
}

/* ---------- Data ---------- */
function allPromos() {
  const base = state.data?.promos ?? [];
  const mine = read(LS.custom, []).map((p) => ({ ...p, mine: true }));
  return [...mine, ...base];
}
function appsList() {
  const fromData = (state.data?.promos ?? []).map((p) => p.app);
  const fromSrc = (state.data?.sources ?? []).map((s) => s.app);
  return [...new Set([...fromData, ...fromSrc])].sort((a, b) => a.localeCompare(b, 'id'));
}

async function loadData() {
  state.error = null;
  renderBoard();
  try {
    const res = await fetch('data/promos.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    state.data = await res.json();
  } catch (e) {
    state.error = e;
  }
  if (state.data) markNew();
  renderAll();
}

// Penanda "Baru" bertahan 24 jam sejak promo pertama kali terlihat, supaya tidak hilang hanya karena aplikasi sempat dibuka sebentar.
const NEW_WINDOW = 24 * 60 * 60 * 1000;
function markNew() {
  const raw = read(LS.seen, null);
  const firstRun = raw === null;
  const seen = Array.isArray(raw) ? Object.fromEntries(raw.map((id) => [id, 0])) : (raw || {});
  const now = Date.now();
  for (const p of state.data.promos) if (!(p.id in seen)) seen[p.id] = firstRun ? 0 : now;
  const muted = new Set(read(LS.muted, []));
  state.newIds = new Set(state.data.promos.filter((p) => seen[p.id] && now - seen[p.id] < NEW_WINDOW && !muted.has(p.app)).map((p) => p.id));
  write(LS.seen, seen);
}

/* ---------- Render: papan ---------- */
function filtered(list) {
  const q = state.q.trim().toLowerCase();
  return list
    .filter((p) => state.cat === 'all' || p.category === state.cat)
    .filter((p) => state.showExpired || statusOf(p).key !== 'expired')
    .filter((p) => !q || [p.app, p.title, p.code, p.detail, p.discount].some((v) => v && String(v).toLowerCase().includes(q)))
    .sort(sorter);
}
function sorter(a, b) {
  if (state.sort === 'app') return a.app.localeCompare(b.app, 'id');
  if (state.sort === 'new') return (b.addedAt || '').localeCompare(a.addedAt || '');
  const da = daysLeft(a.validUntil), db = daysLeft(b.validUntil);
  const ka = da === null ? 1e6 : da < 0 ? 1e7 - da : da;
  const kb = db === null ? 1e6 : db < 0 ? 1e7 - db : db;
  return ka - kb;
}

function rowHTML(p) {
  const st = statusOf(p);
  const tags = [
    state.newIds.has(p.id) ? '<span class="tag tag--new">Baru</span>' : '',
    p.mine ? '<span class="tag tag--mine">Catatan Anda</span>' : '',
    !p.mine && !p.verified ? '<span class="tag tag--unv">Belum terverifikasi</span>' : '',
  ].join('');
  return `<li class="row${st.key === 'expired' ? ' row--expired' : ''}">
    <button class="row__btn" type="button" data-id="${esc(p.id)}" aria-label="${esc(p.app)}: ${esc(p.title)}. ${esc(st.text)}">
      <span class="row__flap"><span class="flap">${CAT[p.category]?.code ?? '?'}</span></span>
      <span class="row__main">
        <span class="row__app">${esc(p.app)} ${tags}</span>
        <span class="row__title">${esc(p.title)}</span>
      </span>
      <span class="row__meta">
        <span class="row__disc">${esc(p.discount || 'Lihat syarat')}</span>
        <span class="row__date">${p.validUntil ? 's/d ' + fmtDate.format(new Date(p.validUntil + 'T00:00:00')) : 'Periode di aplikasi'}</span>
        <span><span class="status ${st.cls}">${esc(st.text)}</span></span>
      </span>
    </button>
  </li>`;
}

function renderBoard() {
  const board = $('#board'), rows = $('#rows'), box = $('#boardState'), meta = $('#boardMeta');
  if (!state.data && !state.error) {
    board.setAttribute('aria-busy', 'true');
    rows.innerHTML = '';
    box.innerHTML = `<div class="loading" aria-hidden="true"><span class="flap">PSW</span><span class="flap">KA</span><span class="flap">BUS</span><span class="flap">MKN</span></div><p>Memuat papan promo…</p>`;
    return;
  }
  board.setAttribute('aria-busy', 'false');
  if (state.error && !state.data) {
    meta.textContent = 'Data belum termuat.';
    rows.innerHTML = '';
    box.innerHTML = `<p class="state__title">Papan promo gagal dimuat</p>
      <p>${navigator.onLine ? 'Server data tidak menjawab.' : 'Perangkat sedang offline dan belum ada salinan tersimpan.'} Catatan promo Anda sendiri tetap aman di perangkat.</p>
      <button class="btn btn--primary" type="button" data-act="retry">Coba muat lagi</button>`;
    return;
  }
  const all = allPromos();
  const list = filtered(all);
  const active = all.filter((p) => statusOf(p).key !== 'expired').length;
  const updated = state.data?.updated ? fmtDate.format(new Date(state.data.updated + 'T00:00:00')) : '';
  const nNew = state.newIds.size;
  meta.innerHTML = `${active} promo berlaku · data dikurasi ${esc(updated)}${nNew ? ` · <strong>${nNew} baru dalam 24 jam terakhir</strong>` : ''}`;

  renderRoutes();
  rows.innerHTML = list.map(rowHTML).join('');
  if (list.length) { box.innerHTML = ''; return; }
  const catLabel = state.cat === 'all' ? '' : ' ' + CAT[state.cat].label;
  if (state.q) {
    box.innerHTML = `<p class="state__title">Tidak ada promo${catLabel} untuk "${esc(state.q)}"</p>
      <p>Coba nama aplikasi lain, atau cek langsung di halaman resminya.</p>
      <button class="btn btn--ghost" type="button" data-act="clear">Hapus pencarian</button>`;
  } else {
    box.innerHTML = `<p class="state__title">Belum ada promo${catLabel} yang berlaku</p>
      <p>Cek halaman resmi di tab Sumber. Kalau menemukan promo, catat di sini supaya bisa dipantau.</p>
      <a class="btn btn--ghost" href="#sumber">Buka daftar sumber</a>`;
  }
}

/* ---------- Render: rute pesawat ---------- */
function flightLink(from, to) {
  return 'https://www.google.com/travel/flights?hl=id&q=' + encodeURIComponent(`penerbangan ${from} ke ${to}`);
}
function renderRoutes() {
  const el = $('#routeBoard');
  const trips = state.data?.routes ?? [];
  el.hidden = state.cat !== 'pesawat' || !trips.length;
  if (el.hidden) return;
  el.innerHTML = trips.map((t) => `
    <section class="route__trip" aria-label="Rute ${esc(t.name)}">
      <h2 class="route__name">${esc(t.name)}</h2>
      <ol class="route__legs">${t.legs.map((l) => `
        <li class="route__leg">
          <p class="route__iata"><span class="flap">${esc(l.from)}</span><span class="route__arrow" aria-hidden="true">ke</span><span class="flap">${esc(l.to)}</span></p>
          <div class="route__info">
            <p class="route__city">${esc(l.fromCity)} ke ${esc(l.toCity)} · ${l.direct ? 'langsung' : l.transit ? 'transit ' + esc(l.transit) : 'cek transit'}</p>
            <p class="route__air">${l.airlines?.length ? esc(l.airlines.join(', ')) : 'Maskapai belum terkonfirmasi'}</p>
            ${l.note ? `<p class="route__note">${esc(l.note)}</p>` : ''}
            <p class="route__links">
              <a href="${flightLink(l.fromCity, l.toCity)}" target="_blank" rel="noopener noreferrer">Cek jadwal &amp; harga</a>
              ${l.url ? `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">Sumber info rute</a>` : ''}
            </p>
          </div>
        </li>`).join('')}
      </ol>
    </section>`).join('');
}

/* ---------- Render: pantau ---------- */
function renderWatch() {
  const saved = new Set(read(LS.saved, []));
  const list = allPromos().filter((p) => saved.has(p.id)).sort((a, b) => {
    const da = daysLeft(a.validUntil) ?? 1e6, db = daysLeft(b.validUntil) ?? 1e6; return da - db;
  });
  $('#savedRows').innerHTML = list.map(rowHTML).join('');
  $('#savedState').innerHTML = list.length ? '' : `<p class="state__title">Belum ada promo tersimpan</p>
    <p>Buka promo di Papan, lalu tekan "Pantau promo ini". Anda akan diingatkan saat tinggal ${SOON_DAYS} hari.</p>
    <a class="btn btn--ghost" href="#papan">Lihat papan promo</a>`;

  const muted = new Set(read(LS.muted, []));
  const apps = appsList();
  $('#followList').innerHTML = apps.length
    ? apps.map((a) => `<button type="button" class="chip" data-follow="${esc(a)}" aria-pressed="${!muted.has(a)}"><span class="chip__mark" aria-hidden="true"></span>${esc(a)}</button>`).join('')
    : '<p class="hint">Daftar aplikasi muncul setelah data termuat.</p>';

  const soon = list.filter((p) => statusOf(p).key === 'soon').length;
  const badge = $('#watchCount');
  badge.hidden = !soon;
  badge.textContent = soon;
  badge.setAttribute('aria-label', `${soon} promo pantauan segera berakhir`);
  renderNotif();
}

/* ---------- Render: sumber ---------- */
function renderSources() {
  const src = state.data?.sources ?? [];
  if (!src.length) {
    $('#sources').innerHTML = state.error ? '<p>Daftar sumber gagal dimuat. Muat ulang aplikasi saat online.</p>' : '<p>Memuat sumber…</p>';
    return;
  }
  $('#sources').innerHTML = Object.entries(CAT).map(([k, c]) => {
    const items = src.filter((s) => s.category === k);
    if (!items.length) return '';
    return `<section class="src"><h2><span class="flap">${c.code}</span>${c.label}</h2><ul>${items.map((s) =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.app)}<span>${esc(new URL(s.url).hostname.replace('www.', ''))}</span></a></li>`).join('')}</ul></section>`;
  }).join('');
}

/* ---------- Kabar otomatis ---------- */
const feed = { data: null, error: null, loading: false, cat: 'all', newIds: new Set(), at: 0 };
const relTime = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });
function ago(iso) {
  const min = Math.round((Date.parse(iso) - Date.now()) / 60000);
  if (min > -60) return relTime.format(Math.min(min, 0), 'minute');
  if (min > -1440) return relTime.format(Math.round(min / 60), 'hour');
  return relTime.format(Math.round(min / 1440), 'day');
}

async function loadFeed() {
  if (feed.loading) return;
  feed.loading = true;
  feed.error = null;
  if (!feed.data) renderFeed();
  try {
    const res = await fetch(API_BASE + '/api/feed', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    feed.data = await res.json();
    feed.at = Date.now();
    markFeedNew();
  } catch (e) {
    feed.error = e;
  }
  feed.loading = false;
  renderFeed();
}

// "Baru" = judul pertama kali terlihat dalam 24 jam terakhir. Saat app di latar belakang, judul baru juga dikirim sebagai notifikasi.
function markFeedNew() {
  const raw = read(LS.feedSeen, null);
  const firstRun = raw === null;
  const seen = raw || {};
  const now = Date.now();
  const muted = new Set(read(LS.muted, []));
  const fresh = [];
  for (const it of feed.data.items) {
    if (!(it.id in seen)) { seen[it.id] = firstRun ? 0 : now; if (!firstRun && !muted.has(it.app)) fresh.push(it); }
  }
  for (const id of Object.keys(seen)) if (seen[id] && now - seen[id] > 14 * 86400000) delete seen[id];
  feed.newIds = new Set(feed.data.items.filter((it) => seen[it.id] && now - seen[it.id] < NEW_WINDOW && !muted.has(it.app)).map((it) => it.id));
  write(LS.feedSeen, seen);
  if (fresh.length && document.hidden) notifyFeed(fresh);
}

async function notifyFeed(items) {
  if (!swReg || !('Notification' in window) || Notification.permission !== 'granted') return;
  const first = items[0];
  await swReg.showNotification(items.length === 1 ? 'Kabar promo baru' : `${items.length} kabar promo baru`, {
    body: items.length === 1 ? first.title : items.slice(0, 3).map((i) => '· ' + i.title).join('\n'),
    icon: 'icons/icon-192.png', tag: 'feed', data: { url: './#kabar' },
  });
}

function feedRowHTML(it) {
  const tags = [
    feed.newIds.has(it.id) ? '<span class="tag tag--new">Baru</span>' : '',
    it.app ? `<span class="tag tag--app">${esc(it.app)}</span>` : '',
    it.code ? `<span class="tag tag--code">${esc(it.code)}</span>` : '',
  ].join('');
  return `<li class="row"><a class="feed__link" href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">
    <span class="row__flap"><span class="flap">${CAT[it.category]?.code ?? '?'}</span></span>
    <span>
      <span class="feed__src">${esc(it.source || 'Sumber berita')} <span class="feed__time">${esc(ago(it.publishedAt))}</span> ${tags}</span>
      <span class="feed__title">${esc(it.title)}</span>
    </span>
  </a></li>`;
}

function renderFeed() {
  const rows = $('#feedRows'), box = $('#feedState'), meta = $('#feedMeta');
  const badge = $('#feedCount');
  const n = feed.newIds.size;
  badge.hidden = !n;
  badge.textContent = n;
  badge.setAttribute('aria-label', `${n} kabar promo baru`);
  if (!feed.data) {
    rows.innerHTML = '';
    if (feed.error) {
      meta.textContent = 'Kabar belum termuat.';
      box.innerHTML = `<p class="state__title">Kabar promo gagal dimuat</p>
        <p>${navigator.onLine ? 'Server kabar tidak menjawab. Coba lagi sebentar.' : 'Perangkat sedang offline.'} Papan promo tetap bisa dibuka.</p>
        <button class="btn btn--primary" type="button" data-act="feed-retry">Coba muat lagi</button>`;
    } else {
      box.innerHTML = `<div class="loading" aria-hidden="true"><span class="flap">PSW</span><span class="flap">KA</span><span class="flap">BUS</span><span class="flap">MKN</span></div><p>Menarik kabar promo terbaru…</p>`;
    }
    return;
  }
  const t = new Date(feed.data.fetchedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  const failed = (feed.data.failed || []).map((c) => CAT[c]?.label).filter(Boolean);
  meta.innerHTML = `${feed.data.items.length} kabar · ditarik ${esc(t)} WIB${n ? ` · <strong>${n} baru</strong>` : ''}${failed.length ? ` · gagal: ${esc(failed.join(', '))}` : ''}${feed.error ? ' · pembaruan terakhir gagal' : ''}`;
  const list = feed.data.items.filter((it) => feed.cat === 'all' || it.category === feed.cat);
  rows.innerHTML = list.map(feedRowHTML).join('');
  const label = feed.cat === 'all' ? '' : ' ' + CAT[feed.cat].label;
  box.innerHTML = list.length ? '' : `<p class="state__title">Belum ada kabar promo${label} dalam 7 hari terakhir</p>
    <p>Kabar dicek ulang otomatis setiap 10 menit. Sementara itu, cek halaman resminya.</p>
    <a class="btn btn--ghost" href="#sumber">Buka daftar sumber</a>`;
}

function renderAll() {
  renderBoard();
  renderWatch();
  renderSources();
  $('#appList').innerHTML = appsList().map((a) => `<option value="${esc(a)}">`).join('');
}

/* ---------- Detail ---------- */
let current = null;
function openDetail(id) {
  const p = allPromos().find((x) => x.id === id);
  if (!p) return;
  current = p;
  const st = statusOf(p);
  $('#dFlap').textContent = CAT[p.category]?.code ?? '?';
  $('#dApp').textContent = p.app;
  $('#dTitle').textContent = p.title;
  $('#dDetail').textContent = p.detail || '';
  const facts = [
    ['Potongan', p.discount],
    ['Minimal transaksi', p.minSpend],
    ['Berlaku sampai', p.validUntil ? fmtDate.format(new Date(p.validUntil + 'T00:00:00')) : 'Tidak dicantumkan, cek di aplikasi'],
    ['Status', st.text],
  ].filter(([, v]) => v);
  $('#dFacts').innerHTML = facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('#dTrust').textContent = p.mine
    ? 'Dicatat oleh Anda di perangkat ini.'
    : p.verified
      ? 'Dicek dari halaman sumber saat data dikurasi. Syarat bisa berubah: pastikan lagi sebelum bayar.'
      : 'Belum terverifikasi dari halaman resmi. Cek ulang di aplikasinya sebelum dipakai.';
  $('#dStub').hidden = !p.code;
  $('#dCode').textContent = p.code || '';
  const link = $('#dLink');
  link.hidden = !p.url;
  if (p.url) {
    link.href = p.url;
    let host = p.url;
    try { host = new URL(p.url).hostname.replace(/^www\./, ''); } catch { /* biarkan apa adanya */ }
    link.textContent = `Buka sumber: ${host}`;
  }
  $('#dDelete').hidden = !p.mine;
  updateSaveBtn();
  $('#detail').showModal();
}
function updateSaveBtn() {
  const saved = read(LS.saved, []).includes(current.id);
  $('#dSave').textContent = saved ? 'Berhenti memantau' : 'Pantau promo ini';
  $('#dSave').setAttribute('aria-pressed', saved);
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('is-on'), 2400);
}

/* ---------- Jam papan ---------- */
function tickClock() {
  const parts = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).formatToParts(new Date());
  const h = parts.find((x) => x.type === 'hour').value, m = parts.find((x) => x.type === 'minute').value;
  $('#clock').innerHTML = [...h].map((d) => `<span class="flap">${d}</span>`).join('') + '<span class="clock__sep">:</span>' + [...m].map((d) => `<span class="flap">${d}</span>`).join('');
  $('.clock').setAttribute('aria-label', `Jam sekarang ${h}.${m} WIB`);
}

/* ---------- Routing ---------- */
function route() {
  const v = (location.hash || '#papan').slice(1);
  const view = ['papan', 'kabar', 'pantau', 'sumber'].includes(v) ? v : 'papan';
  $$('.view').forEach((s) => { s.hidden = s.id !== 'view-' + view; });
  $$('.tabs__link').forEach((a) => { if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view === 'pantau') renderWatch();
}

/* ---------- Tema ---------- */
function currentTheme() {
  const t = document.documentElement.dataset.theme;
  if (t) return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function applyThemeMeta() {
  const dark = currentTheme() === 'dark';
  $$('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#101214' : '#F4F1EA'));
  $('#themeBtn').setAttribute('aria-label', dark ? 'Pakai tema terang' : 'Pakai tema gelap');
}

/* ---------- Notifikasi & service worker ---------- */
let swReg = null;
async function syncStateToSW() {
  if (!('caches' in window)) return;
  try {
    const c = await caches.open('amrihek-state');
    await c.put('state.json', new Response(JSON.stringify({
      muted: read(LS.muted, []),
      saved: read(LS.saved, []),
      seen: Object.keys(read(LS.seen, {}) || {}),
      feedSeen: Object.keys(read(LS.feedSeen, {}) || {}),
      apiBase: API_BASE,
    }), { headers: { 'content-type': 'application/json' } }));
  } catch { /* penyimpanan cache tidak tersedia */ }
}

async function renderNotif() {
  const btn = $('#notifBtn'), txt = $('#notifStatus');
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    btn.hidden = true;
    txt.textContent = 'Browser ini tidak mendukung notifikasi. Penanda "Baru" dan hitungan promo hampir habis tetap muncul saat aplikasi dibuka.';
    return;
  }
  const perm = Notification.permission;
  const periodic = swReg && 'periodicSync' in swReg;
  let bg = false;
  if (periodic) { try { bg = (await swReg.periodicSync.getTags()).includes('promo-check'); } catch { bg = false; } }
  if (perm === 'granted') {
    btn.hidden = false;
    btn.textContent = 'Kirim notifikasi uji';
    txt.textContent = bg
      ? 'Notifikasi aktif. Aplikasi memeriksa promo di latar belakang sekitar 2 kali sehari, selama aplikasi terpasang.'
      : 'Notifikasi aktif saat aplikasi dibuka. Untuk pemeriksaan latar belakang, pasang aplikasi lewat Chrome di Android atau desktop.';
  } else if (perm === 'denied') {
    btn.hidden = true;
    txt.textContent = 'Notifikasi diblokir di pengaturan browser. Izinkan dari ikon gembok di bilah alamat, lalu muat ulang.';
  } else {
    btn.hidden = false;
    btn.textContent = 'Nyalakan notifikasi';
  }
}

async function enableNotif() {
  if (Notification.permission === 'granted') {
    await swReg?.showNotification('amrihek: notifikasi berjalan', { body: 'Begini tampilan pemberitahuan promo baru.', icon: 'icons/icon-192.png', tag: 'test' });
    toast('Notifikasi uji dikirim');
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    if (swReg && 'periodicSync' in swReg) {
      try { await swReg.periodicSync.register('promo-check', { minInterval: 12 * 60 * 60 * 1000 }); } catch { /* butuh aplikasi terpasang */ }
    }
    await syncStateToSW();
    notifyOnOpen();
    toast('Notifikasi menyala');
  } else {
    toast('Izin notifikasi tidak diberikan');
  }
  renderNotif();
}

// Saat aplikasi dibuka: ingatkan promo pantauan yang tinggal sedikit, sekali per hari per promo.
async function notifyOnOpen() {
  if (!swReg || !('Notification' in window) || Notification.permission !== 'granted') return;
  const saved = new Set(read(LS.saved, []));
  const today = new Date().toISOString().slice(0, 10);
  const sent = read('amrihek.reminded', {});
  for (const p of allPromos()) {
    if (!saved.has(p.id) || statusOf(p).key !== 'soon' || sent[p.id] === today) continue;
    await swReg.showNotification(`${p.app}: ${statusOf(p).text}`, { body: p.title + (p.code ? ` · kode ${p.code}` : ''), icon: 'icons/icon-192.png', tag: 'soon-' + p.id, data: { url: './#pantau' } });
    sent[p.id] = today;
  }
  localStorage.setItem('amrihek.reminded', JSON.stringify(sent));
}

/* ---------- Form tambah ---------- */
function submitAdd(e) {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f));
  let ok = true;
  const mark = (name, bad) => { f.elements[name].closest('.field').classList.toggle('is-bad', bad); if (bad) ok = false; };
  mark('app', !data.app.trim());
  mark('title', !data.title.trim());
  mark('url', !!data.url && !/^https:\/\//i.test(data.url));
  if (!ok) { f.querySelector('.is-bad input')?.focus(); return; }
  const p = {
    id: 'mine-' + Date.now().toString(36),
    category: data.category,
    app: data.app.trim(),
    title: data.title.trim(),
    detail: data.detail.trim() || null,
    code: data.code.trim().toUpperCase() || null,
    discount: data.discount.trim() || null,
    validUntil: data.validUntil || null,
    url: data.url.trim() || null,
    addedAt: new Date().toISOString(),
  };
  write(LS.custom, [p, ...read(LS.custom, [])]);
  f.reset();
  $('#addDlg').close();
  renderAll();
  toast('Promo tercatat di papan');
}

/* ---------- Event ---------- */
function bind() {
  $$('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    state.cat = b.dataset.cat;
    $$('[data-cat]').forEach((x) => x.setAttribute('aria-checked', x === b));
    renderBoard();
  }));
  $('.seg').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const btns = $$('[data-cat]'); const i = btns.indexOf(document.activeElement);
    const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
    n.focus(); n.click();
  });
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; renderBoard(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderBoard(); });
  $('#showExpired').addEventListener('change', (e) => { state.showExpired = e.target.checked; renderBoard(); });

  document.addEventListener('click', (e) => {
    const row = e.target.closest('.row__btn');
    if (row) return openDetail(row.dataset.id);
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'retry') loadData();
    if (act === 'feed-retry') loadFeed();
    if (act === 'clear') { state.q = ''; $('#q').value = ''; renderBoard(); $('#q').focus(); }
    const chip = e.target.closest('[data-follow]');
    if (chip) {
      const set = new Set(read(LS.muted, []));
      const app = chip.dataset.follow;
      set.has(app) ? set.delete(app) : set.add(app);
      write(LS.muted, [...set]);
      chip.setAttribute('aria-pressed', !set.has(app));
    }
  });

  $('#dCopy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(current.code); ok = true; } catch { /* coba cara lama di bawah */ }
    if (!ok) {
      const sel = getSelection(), range = document.createRange();
      range.selectNodeContents($('#dCode'));
      sel.removeAllRanges(); sel.addRange(range);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      if (ok) sel.removeAllRanges();
    }
    toast(ok ? `Kode ${current.code} disalin` : 'Kode sudah diblok, salin manual dengan tekan lama.');
  });
  $('#dSave').addEventListener('click', () => {
    const s = new Set(read(LS.saved, []));
    const was = s.has(current.id);
    was ? s.delete(current.id) : s.add(current.id);
    write(LS.saved, [...s]);
    updateSaveBtn();
    renderBoard(); renderWatch();
    toast(was ? 'Tidak dipantau lagi' : 'Masuk daftar pantauan');
  });
  $('#dDelete').addEventListener('click', () => {
    if (!confirm('Hapus catatan promo ini dari perangkat?')) return;
    write(LS.custom, read(LS.custom, []).filter((p) => p.id !== current.id));
    write(LS.saved, read(LS.saved, []).filter((id) => id !== current.id));
    $('#detail').close();
    renderAll();
    toast('Catatan dihapus');
  });
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  $('#addBtn').addEventListener('click', () => { $('#addDlg').showModal(); $('#addForm [name=category]').value = state.cat === 'all' ? 'kereta' : state.cat; });
  $('#addForm').addEventListener('submit', submitAdd);
  $('#addForm').addEventListener('input', (e) => e.target.closest('.field')?.classList.remove('is-bad'));

  $('#notifBtn').addEventListener('click', enableNotif);

  $('#feedReload').addEventListener('click', loadFeed);
  $$('#feedSeg .seg__btn').forEach((b) => b.addEventListener('click', () => {
    feed.cat = b.dataset.fcat;
    $$('#feedSeg .seg__btn').forEach((x) => x.setAttribute('aria-checked', x === b));
    renderFeed();
  }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - feed.at > FEED_EVERY) loadFeed();
  });

  $('#themeBtn').addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem(LS.theme, next);
    applyThemeMeta();
  });

  let deferred;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('#installBtn').hidden = false; });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    $('#installBtn').hidden = true;
  });
  window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; toast('Aplikasi terpasang'); });

  const net = () => {
    const bar = $('#netbar');
    bar.hidden = navigator.onLine;
    bar.textContent = 'Offline: menampilkan data terakhir yang tersimpan.';
  };
  addEventListener('online', () => { net(); loadData(); loadFeed(); });
  addEventListener('offline', net);
  net();

  addEventListener('hashchange', route);
}

/* ---------- Mulai ---------- */
async function start() {
  bind();
  applyThemeMeta();
  tickClock();
  setInterval(tickClock, 15000);
  route();
  if ('serviceWorker' in navigator) {
    try { swReg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; } catch { swReg = null; }
  }
  await loadData();
  loadFeed();
  setInterval(loadFeed, FEED_EVERY);
  syncStateToSW();
  notifyOnOpen();
}
start();
