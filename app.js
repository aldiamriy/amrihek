'use strict';

// Ikon digambar sendiri, satu bentuk per kategori, isi penuh supaya terbaca di ubin kecil.
// Urutan tab mengikuti prioritas pemilik: kuliner dan hiburan dulu, transportasi menyusul.
const CAT = {
  makanan: { code: 'MKN', label: 'Makanan', icon: 'M11 9H9V2H7v7H5V2H3v7c0 2.1 1.7 3.8 3.8 4V22h2.5v-9c2-.2 3.7-1.9 3.7-4V2h-2zm5-3v8h2.5v8H21V2c-2.8 0-5 2.2-5 4z' },
  // AYCE: buffet dan all you can eat dipisah dari Makanan atas permintaan pemilik. Ikon piring dan garpu.
  ayce: { code: 'AYC', label: 'AYCE', icon: 'M14 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zm0 2.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM2 3h1v5h.75V3h1v5h.75V3h1v6.2a1.6 1.6 0 0 1-1 1.5V21H3v-10.3a1.6 1.6 0 0 1-1-1.5z', evenodd: true },
  minuman: { code: 'MNM', label: 'Minuman', icon: 'M5 6h14v2H5zm1 3h12l-1.5 13h-9zm6.4-7.6 4 .9-.4 1.9-2.2-.5-.3 1.3h-2z' },
  hiburan: { code: 'HBR', label: 'Hiburan', icon: 'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zm13 2v2h1.5V8zm0 3v2h1.5v-2zm0 3v2h1.5v-2z', evenodd: true },
  pakaian: { code: 'PKN', label: 'Pakaian', icon: 'M8 2 2 5.5 4 10l2.5-1V22h11V9l2.5 1 2-4.5L16 2c-.5 1.7-2.1 3-4 3S8.5 3.7 8 2z' },
  bus: { code: 'BUS', label: 'Bus', icon: 'M4 16c0 .9.4 1.7 1 2.2V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.8c.6-.5 1-1.3 1-2.2V6c0-3.5-3.6-4-8-4S4 2.5 4 6zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12z' },
  penginapan: { code: 'INP', label: 'Penginapan', icon: 'M2 5h2.5v8.5H11V8h7.5A3.5 3.5 0 0 1 22 11.5V20h-2.5v-3h-15v3H2zm5.5 2.5a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5z' },
  pesawat: { code: 'PSW', label: 'Pesawat', icon: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z' },
  kereta: { code: 'KA', label: 'Kereta', icon: 'M12 2C8 2 4 2.5 4 6v9.5A3.5 3.5 0 0 0 7.5 19L6 20.5v.5h2l2-2h4l2 2h2v-.5L16.5 19a3.5 3.5 0 0 0 3.5-3.5V6c0-3.5-4-4-8-4zM7.5 17a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM11 10H6V6h5zm2 0V6h5v4zm3.5 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z' },
  barang: { code: 'BRG', label: 'Barang', icon: 'M12 1a5 5 0 0 0-5 5v1H3v15h18V7h-4V6a5 5 0 0 0-5-5zm0 2a3 3 0 0 1 3 3v1H9V6a3 3 0 0 1 3-3z', evenodd: true },
};
const catIcon = (k) => CAT[k] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path ${CAT[k].evenodd ? 'fill-rule="evenodd" ' : ''}d="${CAT[k].icon}"/></svg>` : '';
// Tombol Shopee di deret kategori (setelah Barang): menyaring promo Shopee, ShopeePay, ShopeeFood, dan SPayLater lintas kategori.
// Logo dari Simple Icons (CC0).
const SHOPEE_LOGO = 'M15.9414 17.9633c.229-1.879-.981-3.077-4.1758-4.0969-1.548-.528-2.277-1.22-2.26-2.1719.065-1.056 1.048-1.825 2.352-1.85a5.2898 5.2898 0 0 1 2.8838.89c.116.072.197.06.263-.039.09-.145.315-.494.39-.62.051-.081.061-.187-.068-.281-.185-.1369-.704-.4149-.983-.5319a6.4697 6.4697 0 0 0-2.5118-.514c-1.909.008-3.4129 1.215-3.5389 2.826-.082 1.1629.494 2.1078 1.73 2.8278.262.152 1.6799.716 2.2438.892 1.774.552 2.695 1.5419 2.478 2.6969-.197 1.047-1.299 1.7239-2.818 1.7439-1.2039-.046-2.2878-.537-3.1278-1.19l-.141-.11c-.104-.08-.218-.075-.287.03-.05.077-.376.547-.458.67-.077.108-.035.168.045.234.35.293.817.613 1.134.775a6.7097 6.7097 0 0 0 2.8289.727 4.9048 4.9048 0 0 0 2.0759-.354c1.095-.465 1.8029-1.394 1.9449-2.554zM11.9986 1.4009c-2.068 0-3.7539 1.95-3.8329 4.3899h7.6657c-.08-2.44-1.765-4.3899-3.8328-4.3899zm7.8516 22.5981-.08.001-15.7843-.002c-1.074-.04-1.863-.91-1.971-1.991l-.01-.195L1.298 6.2858a.459.459 0 0 1 .45-.494h4.9748C6.8448 2.568 9.1607 0 11.9996 0c2.8388 0 5.1537 2.5689 5.2757 5.7898h4.9678a.459.459 0 0 1 .458.483l-.773 15.5883-.007.131c-.094 1.094-.979 1.9769-2.0709 2.0059z';
const isShopee = (p) => /shopee|spaylater/i.test(`${p.app || ''} ${p.title || ''}`);
// Sub-jenis promo Shopee untuk saringan kecil di panel Shopee.
const shopeeKind = (p) => {
  const t = `${p.app || ''} ${p.title || ''}`;
  if (/shopeefood/i.test(t)) return 'food';
  if (/shopeepay|spaylater/i.test(t)) return 'pay';
  return 'shop';
};
const catName = (k) => k === 'shopee' ? 'Shopee' : CAT[k].label;
const flapHTML = (k, extra = '') => `<span class="flap flap--${esc(k)}${extra}">${catIcon(k)}${CAT[k]?.code ?? '?'}</span>`;
function segHTML(attr) {
  // "Semua" memakai ikon empat kotak: semua kategori sekaligus.
  const all = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>';
  return `<button type="button" role="radio" class="seg__btn" ${attr}="all" aria-checked="true"><span class="seg__ico seg__ico--all">${all}</span><span class="seg__lbl">Semua</span></button>` +
    Object.entries(CAT).map(([k, c]) => `<button type="button" role="radio" class="seg__btn" ${attr}="${k}" aria-checked="false"><span class="seg__ico flap--${k}">${catIcon(k)}</span><span class="seg__lbl">${c.label}</span></button>`).join('') +
    `<button type="button" role="radio" class="seg__btn" ${attr}="shopee" aria-checked="false"><span class="seg__ico seg__ico--shopee"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${SHOPEE_LOGO}"/></svg></span><span class="seg__lbl">Shopee</span></button>`;
}

// Rute yang dipantau dan aturan "promo besar", dipakai untuk filter cepat di Papan dan Kabar.
const MY_ROUTES = [
  { a: /bali|denpasar|ngurah rai|\bdps\b/i, b: /merauke|\bmkq\b/i },
  { a: /merauke|\bmkq\b/i, b: /jayapura|sentani|\bdjj\b/i },
  { a: /bali|denpasar|ngurah rai|\bdps\b/i, b: /yogyakarta|jogja|yogya|\byia\b/i },
  { a: /bali|denpasar|ngurah rai|\bdps\b/i, b: /singapura|singapore|kuala lumpur|malaysia|penang|bangkok|thailand|phuket|vietnam|ho chi minh|hanoi|manila|tokyo|osaka|jepang|japan|seoul|korea|hong kong|taipei|taiwan|shanghai|guangzhou|china|tiongkok|australia|sydney|melbourne|perth|darwin|brisbane|dili|timor leste|luar negeri|internasional|abroad/i },
];
// Kota penginapan yang dipantau pemilik.
const MY_CITIES = /purwokerto|banyumas|baturraden|malang|\bbatu\b|yogyakarta|jogja|yogya|sleman|bantul|kroya|cilacap|\bbali\b|denpasar|ubud|kuta|ambarawa|salatiga|bandungan/i;
function onMyRoute(p) {
  if (p.routes?.length || p.cities?.length) return true;
  if (['penginapan', 'hiburan', 'makanan', 'ayce'].includes(p.category) && MY_CITIES.test([p.title, p.detail].join(' '))) return true;
  const t = [p.title, p.detail].join(' ');
  return MY_ROUTES.some((r) => r.a.test(t) && r.b.test(t));
}
function isBigPromo(p) {
  const t = [p.title, p.discount].filter(Boolean).join(' ').toLowerCase();
  const pct = [...t.matchAll(/(\d{1,3})\s*(%|persen)/g)].map((m) => +m[1]);
  if (pct.length) return Math.max(...pct) >= 40;
  if (/gratis|beli 1 gratis|buy 1 get 1|rp\s?0\b/.test(t)) return true;
  return [...t.matchAll(/rp\s?([\d.]+)\s*(juta|jt|ribu|rb)?/g)].some((m) => {
    const n = parseFloat(m[1].replace(/\./g, ''));
    const v = /juta|jt/.test(m[2] || '') ? n * 1e6 : /ribu|rb/.test(m[2] || '') ? n * 1e3 : n;
    return v >= 100000;
  });
}
const SOON_DAYS = 3;
// Kabar otomatis dilayani fungsi Vercel /api/feed. Salinan di GitHub Pages tidak punya server, jadi memakai alamat Vercel.
const API_BASE = location.hostname.endsWith('github.io') ? 'https://amrihek.vercel.app' : '';
const FEED_EVERY = 10 * 60 * 1000;
const LS = {
  custom: 'amrihek.custom',
  saved: 'amrihek.saved',
  muted: 'amrihek.muted',
  seen: 'amrihek.seen',
  theme: 'amrihek.tema',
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
  shopeeSub: 'all',
  q: '',
  sort: 'expiry',
  showExpired: false,
  big: false,
  route: false,
  newIds: new Set(),
};

/* ---------- Tanggal ---------- */
const fmtDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtClock = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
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

// silent = muat ulang di latar (timer, kembali ke app): tidak menampilkan kerangka memuat, cukup kabari bila ada promo baru.
async function loadData(silent = false) {
  if (state.loading) return;
  state.loading = true;
  state.error = null;
  const before = new Set((state.data?.promos ?? []).map((p) => p.id));
  if (!silent) renderBoard();
  try {
    const res = await fetch('data/promos.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    state.data = await res.json();
    state.loadedAt = Date.now();
  } catch (e) {
    state.error = e;
  }
  state.loading = false;
  if (state.data) markNew();
  renderAll();
  const added = before.size ? state.data.promos.filter((p) => !before.has(p.id)).length : 0;
  if (added) toast(`${added} promo baru masuk ke papan`);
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
    .filter((p) => state.cat === 'all' || (state.cat === 'shopee' ? isShopee(p) && (state.shopeeSub === 'all' || shopeeKind(p) === state.shopeeSub) : p.category === state.cat))
    .filter((p) => !state.big || isBigPromo(p))
    .filter((p) => !state.route || onMyRoute(p))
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

// Kalimat pertama detail, dipotong rapi agar muat dua baris di HP.
function summary(text = '', skip = '') {
  // Titik setelah singkatan (min., maks., s.d.) bukan akhir kalimat.
  let first = (text.match(/^.*?(?<!\b(?:min|maks|s\.d|dll|dst|no|tgl|jl|rp|ca|sd))[.!?](?=\s|$)/i)?.[0] || text).trim();
  // Jangan ulangi baris diskon; pakai kalimat berikutnya bila kalimat pertama hanya menyalinnya.
  if (skip && first.toLowerCase().startsWith(skip.toLowerCase().slice(0, 10))) first = summary(text.slice(first.length).trim());
  return first.length > 130 ? first.slice(0, 127).replace(/\s+\S*$/, '') + '…' : first;
}
// "Rp2.500.000 (debit)" menjadi "Rp2,5 jt (debit)".
function shortRp(v) {
  return String(v).replace(/Rp\s?([\d.]+)/g, (m, n) => {
    const x = Number(n.replace(/\./g, ''));
    if (x >= 1e6) return 'Rp' + String(+(x / 1e6).toFixed(1)).replace('.', ',') + ' jt';
    if (x >= 1e3) return 'Rp' + Math.round(x / 1e3) + ' rb';
    return m;
  });
}
async function copyCode(code, node) {
  let ok = false;
  try { await navigator.clipboard.writeText(code); ok = true; } catch { /* coba cara lama di bawah */ }
  if (!ok && node) {
    const sel = getSelection(), range = document.createRange();
    range.selectNodeContents(node);
    sel.removeAllRanges(); sel.addRange(range);
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    if (ok) sel.removeAllRanges();
  }
  toast(ok ? `Kode ${code} disalin` : 'Kode sudah diblok, salin manual dengan tekan lama.');
  return ok;
}

function rowHTML(p) {
  const st = statusOf(p);
  const tags = [
    state.newIds.has(p.id) ? '<span class="tag tag--new">Baru</span>' : '',
    isBigPromo(p) ? '<span class="tag tag--big">Besar</span>' : '',
    p.mine ? '<span class="tag tag--mine">Catatan Anda</span>' : '',
    p.auto ? '<span class="tag tag--unv">Otomatis dari berita</span>' : '',
    !p.mine && !p.auto && !p.verified ? '<span class="tag tag--unv">Belum terverifikasi</span>' : '',
  ].join('');
  // Harga/potongan dan kode langsung di bawah judul, supaya promo bisa dipakai tanpa membuka detail.
  const gist = summary(p.detail, p.price || p.discount);
  const value = p.price
    ? `<span class="row__price">${esc(p.price)}</span>${p.discount && !/^(mulai\s)?rp/i.test(p.discount) ? `<span class="row__deal">${esc(p.discount)}</span>` : ''}`
    : `<span class="row__disc">${esc(p.discount || 'Lihat syarat')}</span>`;
  const code = p.code
    ? `<span class="row__code"><span class="row__code-val">${esc(p.code)}</span><button class="btn btn--ghost row__copy" type="button" data-copy="${esc(p.code)}" aria-label="Salin kode ${esc(p.code)}">Salin</button></span>`
    : '<span class="row__nocode">Tanpa kode</span>';
  // Hanya judul yang berupa tombol (untuk keyboard); klik di bagian lain baris juga membuka detail lewat handler di li.
  return `<li class="row${st.key === 'expired' ? ' row--expired' : ''}" data-row="${esc(p.id)}">
    <span class="row__flap" aria-hidden="true">${flapHTML(p.category)}</span>
    <button class="row__btn" type="button" data-id="${esc(p.id)}" aria-label="${esc(p.app)}: ${esc(p.title)}. ${esc(st.text)}">
      <span class="row__app">${esc(p.app)} ${tags}</span>
      <span class="row__title">${esc(p.title)}</span>
    </button>
    <div class="row__key">${value}${code}${p.minSpend ? `<span class="row__min">min ${esc(shortRp(p.minSpend))}</span>` : ''}</div>
    ${gist ? `<p class="row__gist">${esc(gist)}</p>` : ''}
    <div class="row__meta">
      <span class="row__date">${p.validUntil ? 's/d ' + fmtDate.format(new Date(p.validUntil + 'T00:00:00')) : 'Periode di aplikasi'}</span>
      <span class="status ${st.cls}">${esc(st.text)}</span>
    </div>
  </li>`;
}

function renderBoard() {
  const board = $('#board'), rows = $('#rows'), box = $('#boardState'), meta = $('#boardMeta');
  if (!state.data && !state.error) {
    board.setAttribute('aria-busy', 'true');
    rows.innerHTML = '';
    box.innerHTML = `<div class="loading" aria-hidden="true">${Object.keys(CAT).slice(0, 4).map((k) => flapHTML(k)).join('')}</div><p>Memuat papan promo…</p>`;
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
  const today = all.filter((p) => daysLeft(p.validUntil) === 0).length;
  const loaded = state.loadedAt ? fmtClock.format(new Date(state.loadedAt)) : '';
  meta.innerHTML = [
    `<strong>${active} promo berlaku</strong>`,
    nNew ? `${nNew} baru hari ini` : '',
    today ? `<span class="meta--hot">${today} berakhir hari ini</span>` : '',
    `dicek ${esc(updated)}`,
    loaded ? `dimuat ${loaded} WIB` : '',
  ].filter(Boolean).join(' · ');

  const expired = all.length - active;
  const exBtn = $('#expiredBtn');
  exBtn.hidden = !expired;
  exBtn.setAttribute('aria-pressed', state.showExpired);
  exBtn.textContent = state.showExpired ? 'Sembunyikan promo yang sudah berakhir' : `Lihat ${expired} promo yang sudah berakhir`;

  renderRoutes();
  renderStays();
  renderShopee();
  renderGoshow();
  renderIntl();
  renderTips();
  rows.innerHTML = list.map(rowHTML).join('');
  if (list.length) { box.innerHTML = ''; return; }
  const catLabel = (state.cat === 'all' ? '' : ' ' + catName(state.cat)) + (state.big ? ' besar' : '') + (state.route ? ' untuk rute Anda' : '');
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
  el.hidden = !(state.cat === 'pesawat' || state.route) || !trips.length;
  if (el.hidden) return;
  el.innerHTML = trips.map((t) => `
    <section class="route__trip" aria-label="Rute ${esc(t.name)}">
      <h2 class="route__name">${esc(t.name)}</h2>
      <ol class="route__legs">${t.legs.map((l) => `
        <li class="route__leg">
          <p class="route__iata"><span class="flap flap--pesawat">${esc(l.from)}</span><span class="route__arrow" aria-hidden="true">ke</span><span class="flap flap--pesawat">${esc(l.to)}</span></p>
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

/* ---------- Panel Shopee ---------- */
// Muncul saat tombol Shopee dipilih. Dibangun sekali lalu hanya diperbarui, supaya isian kalkulator dan fokus tidak hilang saat papan digambar ulang.
// Panel ini sengaja di luar #board (aria-live) agar hitung mundur tidak dibacakan pembaca layar tiap menit.
const SHOPEE_SUBS = [['all', 'Semua'], ['shop', 'Belanja'], ['food', 'ShopeeFood'], ['pay', 'ShopeePay & SPayLater']];
const wibDate = (y, m, d, h = 0, mi = 0) => new Date(Date.UTC(y, m - 1, d, h - 7, mi));
const wibNow = () => { const n = new Date(Date.now() + 7 * 3600e3); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; };
// Momen promo yang berulang. Jam Live XTRA dari detik; tanggal kembar dan tanggal 25 (gajian) adalah pola kampanye, isi promonya tetap cek di aplikasi.
function shopeeMoments() {
  const now = Date.now(), { y, m, d } = wibNow();
  const live = [wibDate(y, m, d, 12), wibDate(y, m, d, 20), wibDate(y, m, d + 1, 12)].find((t) => t > now);
  let twin = null;
  for (let k = 0; k < 13 && !twin; k++) { const mm = ((m - 1 + k) % 12) + 1, yy = y + Math.floor((m - 1 + k) / 12), t = wibDate(yy, mm, mm); if (t > now) twin = { t, label: `${mm}.${mm}` }; }
  const pay = [wibDate(y, m, 25), wibDate(y, m + 1, 25)].find((t) => t > now);
  return [
    { id: 'live', name: 'Shopee Live XTRA', t: live, hours: 1, note: 'Promo di Shopee Live tiap hari pukul 12.00 dan 20.00 WIB.', src: 'https://inet.detik.com/cyberlife/d-7209090/serbu-shopee-live-diskon-murah-hingga-80-hadir-2-kali-setiap-hari', srcLabel: 'detik' },
    { id: 'twin', name: `Tanggal kembar ${twin.label}`, t: twin.t, hours: 2, note: 'Shopee biasa membuat kampanye besar di tanggal kembar, mulai tengah malam. Klaim voucher sejak sehari sebelumnya.' },
    { id: 'pay', name: 'Tanggal gajian (25)', t: pay, hours: 2, note: 'Promo gajian biasanya mulai tanggal 25, contohnya ShopeeFood Gajian Makan Murah 25 sampai 27 Des di papan ini.' },
  ];
}
const fmtWhen = (t) => new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).format(t).replace(/\./g, ':').replace(/(\d+):(\d+)$/, '$1.$2') + ' WIB';
function fmtLeft(ms) {
  const mins = Math.max(0, Math.round(ms / 60000)), dd = Math.floor(mins / 1440), hh = Math.floor((mins % 1440) / 60), mm = mins % 60;
  if (dd) return `${dd} hari ${hh} jam lagi`;
  if (hh) return `${hh} jam ${mm} menit lagi`;
  return mins ? `${mm} menit lagi` : 'mulai sekarang';
}
// Tautan Google Kalender biasa (tanpa data pribadi), supaya pengingat ada di HP walau aplikasi ini tertutup.
const calLink = (mo) => {
  const f = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(mo.name + ' (Shopee)') + '&dates=' + f(mo.t) + '/' + f(+mo.t + mo.hours * 3600e3) + '&details=' + encodeURIComponent(mo.note);
};
const numIn = (v) => Number(String(v || '').replace(/\D/g, '')) || 0;
function shopeeCalc() {
  const f = $('#shCalc'); if (!f) return;
  const v = (n) => numIn(f.elements[n].value);
  const price = v('price'), disc = v('disc'), cap = v('cap'), extra = v('extra'), ship = v('ship'), shipOff = v('shipOff'), coin = v('coin');
  const pct = f.elements.discType.value === 'pct';
  let shopOff = pct ? Math.round(price * Math.min(disc, 100) / 100) : disc;
  if (pct && cap) shopOff = Math.min(shopOff, cap);
  shopOff = Math.min(shopOff, price);
  const goods = Math.max(0, price - shopOff - extra);
  const total = Math.max(0, goods + Math.max(0, ship - shipOff) - coin);
  const saved = price + ship - total;
  const out = $('#shResult');
  if (!price) { out.innerHTML = 'Isi harga barang untuk melihat total.'; return; }
  out.innerHTML = `<span class="shopee__total">Bayar ${fmtRp(total)}</span>
    <span>Hemat ${fmtRp(saved)}${price + ship ? ` (${Math.round(saved / (price + ship) * 100)}%)` : ''}: voucher toko ${fmtRp(shopOff)}, tambahan ${fmtRp(Math.min(extra, price - shopOff))}, ongkir ${fmtRp(Math.min(shipOff, ship))}, koin ${fmtRp(Math.min(coin, goods + Math.max(0, ship - shipOff)))}.</span>`;
}
function renderShopee() {
  const el = $('#shopeeBoard');
  el.hidden = state.cat !== 'shopee' || !state.data;
  if (el.hidden) return;
  if (!el.dataset.built) {
    el.dataset.built = '1';
    el.innerHTML = `<h2 class="route__name">Alat Shopee</h2>
      <div class="shopee__subs" role="radiogroup" aria-label="Jenis promo Shopee" id="shSubs"></div>
      <h3 class="shopee__h">Jam promo berikutnya</h3>
      <ol class="shopee__moments" id="shMoments"></ol>
      <h3 class="shopee__h">Hitung harga akhir</h3>
      <form class="shopee__calc" id="shCalc" novalidate>
        <label class="field">Harga barang (Rp)<input name="price" inputmode="numeric" autocomplete="off" placeholder="contoh 134442"></label>
        <fieldset class="shopee__disc"><legend>Voucher toko</legend>
          <div class="shopee__row">
            <input name="disc" inputmode="numeric" autocomplete="off" aria-label="Besar voucher toko" placeholder="0">
            <select name="discType" aria-label="Satuan voucher toko"><option value="pct">%</option><option value="rp">Rp</option></select>
          </div>
        </fieldset>
        <label class="field">Maks. potongan voucher % (Rp, opsional)<input name="cap" inputmode="numeric" autocomplete="off" placeholder="0"></label>
        <label class="field">Diskon tambahan / voucher Shopee (Rp)<input name="extra" inputmode="numeric" autocomplete="off" placeholder="0"></label>
        <label class="field">Ongkir (Rp)<input name="ship" inputmode="numeric" autocomplete="off" placeholder="0"></label>
        <label class="field">Potongan gratis ongkir (Rp)<input name="shipOff" inputmode="numeric" autocomplete="off" placeholder="0"></label>
        <label class="field">Koin Shopee dipakai (Rp)<input name="coin" inputmode="numeric" autocomplete="off" placeholder="0"></label>
        <output class="shopee__result" id="shResult" for="shCalc" aria-live="polite"></output>
        <button type="reset" class="btn btn--ghost btn--sm">Kosongkan</button>
      </form>
      <p class="plan__hint">Kalkulator hanya menjumlah angka yang Anda isi. Syarat voucher (minimal belanja, kuota) tetap ikut ketentuan di aplikasi.</p>`;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-shsub]'); if (!b) return;
      state.shopeeSub = b.dataset.shsub; renderBoard(); $(`[data-shsub="${state.shopeeSub}"]`)?.focus();
    });
    el.addEventListener('keydown', (e) => {
      const b = e.target.closest('[data-shsub]'); if (!b || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const i = SHOPEE_SUBS.findIndex(([k]) => k === b.dataset.shsub), n = SHOPEE_SUBS[(i + (e.key === 'ArrowRight' ? 1 : SHOPEE_SUBS.length - 1)) % SHOPEE_SUBS.length][0];
      state.shopeeSub = n; renderBoard(); $(`[data-shsub="${n}"]`)?.focus();
    });
    const f = $('#shCalc');
    f.addEventListener('input', shopeeCalc);
    f.addEventListener('change', shopeeCalc);
    f.addEventListener('reset', () => setTimeout(shopeeCalc));
    f.addEventListener('submit', (e) => e.preventDefault());
    shopeeCalc();
    // Hitung mundur diperbarui tiap 30 detik saja selama panel terlihat.
    setInterval(() => { if (!el.hidden) renderMoments(); }, 30000);
  }
  const live = (state.data.promos || []).filter((p) => isShopee(p) && statusOf(p).key !== 'expired');
  const count = (k) => k === 'all' ? live.length : live.filter((p) => shopeeKind(p) === k).length;
  $('#shSubs').innerHTML = SHOPEE_SUBS.map(([k, l]) => `<button type="button" role="radio" class="chip" data-shsub="${k}" aria-checked="${state.shopeeSub === k}" tabindex="${state.shopeeSub === k ? 0 : -1}">${l} <span class="shopee__n">${count(k)}</span></button>`).join('');
  renderMoments();
}
function renderMoments() {
  const now = Date.now();
  $('#shMoments').innerHTML = shopeeMoments().map((mo) => `<li class="shopee__moment">
    <span class="shopee__mname">${esc(mo.name)}</span>
    <span class="shopee__left">${fmtLeft(mo.t - now)}</span>
    <span class="shopee__when">${esc(fmtWhen(mo.t))}</span>
    <span class="shopee__note">${esc(mo.note)}${mo.src ? ` (<a href="${esc(mo.src)}" target="_blank" rel="noopener noreferrer">${esc(mo.srcLabel)}</a>)` : ''}</span>
    <a class="btn btn--ghost btn--sm" href="${esc(calLink(mo))}" target="_blank" rel="noopener noreferrer">Simpan ke kalender</a>
  </li>`).join('');
}

// Papan penginapan hemat per kota: tampil di kategori Penginapan atau saat "Rute & kota saya" aktif.
function renderStays() {
  const el = $('#stayBoard');
  const st = state.data?.stays;
  el.hidden = !(state.cat === 'penginapan' || state.route) || !st?.cities?.length;
  if (el.hidden) return;
  const budget = new Intl.NumberFormat('id-ID').format(st.budget);
  el.innerHTML = `<h2 class="route__name">Penginapan di bawah Rp${budget} per malam${st.dates ? ', ' + esc(st.dates) : ''}</h2>
    <p class="stay__note">${esc(st.note)}</p>
    ${st.cities.map((c) => `
    <section class="route__trip" aria-label="Penginapan ${esc(c.city)}">
      <h3 class="stay__city">${flapHTML('penginapan')} ${esc(c.city)}${c.when ? ` <span class="stay__when">${esc(c.when)}</span>` : ''}</h3>
      <ul class="stay__list">${c.hotels.map((h) => `
        <li class="stay__item">
          <span class="stay__name">${h.url ? `<a href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${esc(h.name)}</a>` : esc(h.name)}</span>
          <span class="stay__area">${esc(h.area || '')}</span>
          <span class="stay__price">${h.priceFrom ? esc(h.priceFrom) : 'cek harga'}</span>
          ${h.total ? `<span class="stay__total">${esc(h.total)}</span>` : ''}
          <span class="stay__chips">${h.src ? `<span class="stay__src stay__src--${h.src === 'Agoda' ? 'ag' : 'bk'}">${esc(h.src)}</span>` : ''}${h.disc ? `<span class="stay__deal">${esc(h.disc)}</span>` : ''}${h.score ? `<span class="stay__score">Skor ${esc(h.score)}${h.reviews ? ` · ${esc(h.reviews)} ulasan` : ''}</span>` : ''}${h.promo ? '<span class="tag tag--big">Promo akhir tahun</span>' : ''}${h.deal ? `<span class="stay__deal">${esc(h.deal)}</span>` : ''}</span>
        </li>`).join('')}
      </ul>
      <p class="route__links">${(c.links || [{ label: '', url: c.url }]).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">Cek ${esc(c.city)}${l.label ? ' di ' + esc(l.label) : ''}</a>`).join('')}</p>
    </section>`).join('')}`;
}

// Papan tarif go show kereta Jawa, tampil di kategori Kereta atau saat "Rute & kota saya" aktif.
function renderGoshow() {
  const el = $('#goshowBoard');
  const g = state.data?.goshow;
  el.hidden = !(state.cat === 'kereta' || state.route) || !g?.rows?.length;
  if (el.hidden) return;
  const rp = (n, from) => (from ? 'mulai ' : '') + '<b>Rp' + new Intl.NumberFormat('id-ID').format(n) + '</b>';
  const rows = [...g.rows].sort((a, b) => b.mine - a.mine);
  el.innerHTML = `<h2 class="route__name">${flapHTML('kereta')} ${esc(g.title)}</h2>
    <ul class="gs__rules">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    <ul class="gs__list">${rows.map((r) => `
      <li class="gs__item${r.mine ? ' gs__item--mine' : ''}">
        <span class="gs__rel">${esc(r.rel)}${r.mine ? ' <span class="tag tag--route">Rute Anda</span>' : ''}</span>
        <span class="gs__trains">${esc(r.trains)}</span>
        <span class="gs__fare"><span>Ekonomi ${rp(r.eko, r.from)}</span><span>Eksekutif ${rp(r.eks, r.from)}</span></span>
      </li>`).join('')}
    </ul>
    <p class="stay__note">${esc(g.note)} Sumber: <a href="${esc(g.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(g.source)}</a>.</p>
    <p class="route__links">${g.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`).join('')}</p>`;
}

// Tiket luar negeri termurah dari Bali, tampil di kategori Pesawat atau saat "Rute & kota saya" aktif.
function renderIntl() {
  const el = $('#intlBoard');
  const g = state.data?.intl;
  el.hidden = !(state.cat === 'pesawat' || state.route) || !g?.rows?.length;
  if (el.hidden) return;
  const rp = (n) => 'Rp' + new Intl.NumberFormat('id-ID').format(n);
  el.innerHTML = `<h2 class="route__name">${flapHTML('pesawat')} ${esc(g.title)}</h2>
    <p class="stay__note">${esc(g.note)}</p>
    <ul class="gs__list">${[...g.rows].sort((a, b) => a.price - b.price).map((r) => `
      <li><a class="gs__item intl__item" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
        <span class="gs__rel"><span class="flap flap--pesawat">DPS</span> ke ${esc(r.to)}</span>
        <span class="gs__trains">${esc(r.dates)} · ${esc(r.stops)} · ${esc(r.dur)}</span>
        <span class="gs__fare"><span>PP mulai <b>${rp(r.price)}</b></span></span>
      </a></li>`).join('')}
    </ul>`;
}

// Tips waktu berkunjung (antre, macet) dari laporan libur tahun lalu, tampil di kategori Hiburan atau saat "Rute & kota saya" aktif.
const TIPS_LVL = { padat: 'Paling padat', ramai: 'Ramai', longgar: 'Lebih longgar' };
const fmtPlanDay = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
function renderTips() {
  const el = $('#tipsBoard');
  const t = state.data?.tips;
  // Panel trip tinggal di tab Malang sendiri, jadi tampil selama datanya ada, tidak lagi menunggu kategori Hiburan.
  el.hidden = !t?.days?.length;
  if (el.hidden) return;
  const link = (s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`;
  // Perencana di atas (dipilih pengguna), data mentah dilipat di bawah supaya daftar promo tidak terdorong jauh.
  el.innerHTML = `<h2 class="route__name">${flapHTML('hiburan')} ${esc(t.title)}</h2>
    <p class="stay__note">${esc(t.note)}</p>
    ${t.itin?.days?.length ? '<section id="itinBox" class="spot" aria-labelledby="itinTitle"></section>' : ''}
    ${t.spots?.list?.length ? '<section id="spotBox" class="spot" aria-labelledby="spotTitle"></section>' : ''}
    ${t.guide?.tabs?.length ? '<section id="guideBox" class="spot" aria-labelledby="guideTitle"></section>' : ''}
    ${t.plan ? '<div id="planBox" class="plan"></div>' : ''}
    ${t.tickets?.groups?.length ? '<section id="tixBox" class="tix" aria-labelledby="tixTitle"></section>' : ''}
    ${t.buy ? `<section class="plan__card buy" aria-labelledby="buyTitle">
      <h3 class="stay__city" id="buyTitle">${esc(t.buy.title)}</h3>
      <p class="plan__hint">${esc(t.buy.note)}</p>
      <ol class="buy__list">${t.buy.items.map((x) => `<li><b>${esc(x.head)}.</b> ${esc(x.text)}</li>`).join('')}</ol>
      <p class="plan__hint">Sumber: ${t.buy.sources.map(link).join(', ')}.</p>
    </section>` : ''}
    <details class="tips__more"><summary>Data keramaian libur tahun lalu (${t.days.length})</summary>
      <ul class="tips__days">${t.days.map((d) => `
        <li class="tips__day tips__day--${esc(d.level)}">
          <span class="tips__date">${esc(d.date)}</span>
          <span class="tips__lvl">${esc(TIPS_LVL[d.level] || d.level)}</span>
          <span class="tips__why">${esc(d.why)}</span>
        </li>`).join('')}
      </ul>
    </details>
    <details class="tips__more"><summary>Semua cara menghindari antre dan macet (${t.rules.length})</summary>
      <ul class="gs__rules tips__rules">${t.rules.map((r) => `<li><b>${esc(r.head)}.</b> ${esc(r.text)}</li>`).join('')}</ul>
    </details>
    <details class="tips__more"><summary>Sumber berita (${t.sources.length})</summary>
      <p class="stay__note tips__src">${t.sources.map(link).join(', ')}.</p>
    </details>`;
  if (t.itin?.days?.length) renderItin();
  if (t.spots?.list?.length) renderSpots();
  if (t.guide?.tabs?.length) renderGuide();
  if (t.plan) renderPlan();
  if (t.tickets?.groups?.length) renderTix();
}

// Peta spot: titik dari koordinat OpenStreetMap digambar sebagai SVG sendiri (tanpa ubin peta dari luar),
// supaya tetap jalan offline sebagai PWA dan tidak bergantung layanan peta pihak ketiga. Tiap titik membuka Google Maps.
// Dua tampilan karena tujuh tempat di Oro-oro Ombo berjarak kurang dari 2 km dan akan bertumpuk di peta seluruh area.
const SPOT_VIEWS = {
  semua: { label: 'Seluruh area', top: -7.800, left: 112.475, k: 2560, w: 320, h: 330, box: { top: -7.866, left: 112.515, bottom: -7.900, right: 112.539 } },
  pusat: { label: 'Pusat Batu', top: -7.866, left: 112.515, k: 13333, w: 320, h: 460 },
};
const SPOT_SLOT = { pagi: 'Pagi', siang: 'Siang sampai sore', malam: 'Malam' };
let spotView = 'semua';
const spotMaps = (s) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.approx ? `${s.name} Batu` : `${s.lat},${s.lng}`);
function spotSVG(list, v) {
  const V = SPOT_VIEWS[v];
  const xy = (s) => [(s.lng - V.left) * V.k, (V.top - s.lat) * V.k];
  const inside = (s) => { const [x, y] = xy(s); return x >= 0 && x <= V.w && y >= 0 && y <= V.h; };
  const inBox = (s) => V.box && s.lat <= V.box.top && s.lat >= V.box.bottom && s.lng >= V.box.left && s.lng <= V.box.right;
  const dots = list.map((s, i) => ({ s, n: i + 1 })).filter(({ s }) => inside(s));
  const box = V.box && (() => {
    const [x1, y1] = xy({ lat: V.box.top, lng: V.box.left });
    const [x2, y2] = xy({ lat: V.box.bottom, lng: V.box.right });
    return `<rect class="spot__box" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="6"/>
      <text class="spot__area" x="${x1 + 4}" y="${y2 + 14}">Pusat Batu</text>`;
  })();
  return `<svg class="spot__map" viewBox="0 0 ${V.w} ${V.h}" role="group" aria-label="Peta ${esc(V.label)}">
    <rect class="spot__bg" x="0" y="0" width="${V.w}" height="${V.h}" rx="10"/>
    ${box || ''}
    ${v === 'semua' ? `<text class="spot__area" x="${V.w - 8}" y="${V.h - 8}" text-anchor="end">Kota Malang &#8600;</text>` : ''}
    ${dots.map(({ s, n }) => {
      const [x, y] = xy(s);
      // Di peta seluruh area, titik di dalam kotak pusat cukup ditandai kecil; nomornya ada di peta pusat.
      if (v === 'semua' && inBox(s)) return `<circle class="spot__mini" cx="${x}" cy="${y}" r="3"/>`;
      // Sisi nama (kanan/kiri/atas/bawah) dipilih per titik di data supaya nama tidak menimpa titik tetangga.
      const side = s.lab?.[v] || 'r';
      const [lx, ly, anchor] = { r: [x + 15, y + 4, 'start'], l: [x - 15, y + 4, 'end'], t: [x, y - 16, 'middle'], b: [x, y + 24, 'middle'] }[side];
      return `<a href="${esc(spotMaps(s))}" target="_blank" rel="noopener noreferrer" aria-label="${n}. ${esc(s.name)}, buka di Google Maps">
        <circle class="spot__dot spot__dot--${esc(s.slot)}" cx="${x}" cy="${y}" r="11"/>
        <text class="spot__num spot__num--${esc(s.slot)}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${n}</text>
        <text class="spot__lbl" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(s.short || s.name)}</text></a>`;
    }).join('')}
  </svg>`;
}
function renderSpots(refocus) {
  const box = $('#spotBox');
  const sp = state.data?.tips?.spots;
  if (!box || !sp) return;
  const list = sp.list;
  const day = tixDay();
  const pax = tixPax();
  const price = (s) => {
    const g = tixGroup(s.id);
    const it = g && tixCheapest(g, day);
    return it ? `${pax} orang mulai ${fmtRp(rpNum(tixVal(g, it, day)) * pax)}` : '';
  };
  box.innerHTML = `<h2 class="stay__city" id="spotTitle">Peta spot wisata</h2>
    <p class="plan__hint">${esc(sp.note)}</p>
    <div class="plan__opts" role="radiogroup" aria-label="Tampilan peta">${Object.entries(SPOT_VIEWS).map(([k, V]) =>
      `<button type="button" class="plan__opt" role="radio" aria-checked="${spotView === k}" data-plan="spotview" data-val="${k}">${esc(V.label)}</button>`).join('')}</div>
    ${spotSVG(list, spotView)}
    <p class="spot__legend">${Object.entries(SPOT_SLOT).map(([k, l]) => `<span><i class="spot__key spot__dot--${k}"></i>${esc(l)}</span>`).join('')}</p>
    ${Object.entries(SPOT_SLOT).map(([k, l]) => {
      const rows = list.map((s, i) => ({ s, n: i + 1 })).filter(({ s }) => s.slot === k);
      return `<p class="plan__head">${esc(l)}</p><ol class="spot__list">${rows.map(({ s, n }) => `
        <li class="spot__item">
          <span class="spot__badge spot__dot--${esc(s.slot)}" aria-hidden="true">${n}</span>
          <span class="spot__body">${placePhoto(s)}<b>${esc(s.name)}</b>${s.hint ? `<span class="tips__tip">${esc(s.hint)}</span>` : ''}${price(s) ? `<span class="tix__pax">${esc(price(s))}, ${esc(dayShort(day))}</span>` : ''}${parkLine(s.park)}</span>
          <span class="spot__acts">
            <a class="btn btn--ghost btn--sm" href="${esc(spotMaps(s))}" target="_blank" rel="noopener noreferrer">Maps</a>
            ${tixGroup(s.id) ? `<button type="button" class="btn btn--ghost btn--sm" data-plan="tix" data-val="${esc(s.id)}">Tiket</button>` : ''}
          </span>${socialLinks(s)}
        </li>`).join('')}</ol>`;
    }).join('')}
    ${sp.parkRules?.length ? `<p class="plan__head">Aturan parkir di Batu</p><ul class="buy__list">${sp.parkRules.map((x) => `<li>${esc(x.text)} (<a href="${esc(x.src)}" target="_blank" rel="noopener noreferrer">sumber</a>, ${esc(x.srcDate)})</li>`).join('')}</ul>` : ''}`;
  if (refocus) $(refocus, box)?.focus({ preventScroll: true });
}

// Jadwal harian: urutan tempat per hari dengan biaya untuk jumlah orang yang dipilih.
// Harga tiket dihitung dari data tiket tanggal itu, jadi ikut berubah bila data tiket diperbarui.
let itinDay = null;
function itinCost(st, day, pax) {
  if (st.tix) {
    const g = tixGroup(st.tix);
    const it = g && tixCheapest(g, day);
    if (!it) return { text: 'Tiket tanggal ini belum pasti, cek bagian Tiket' };
    const each = rpNum(tixVal(g, it, day));
    return { sum: each * pax, text: `${/^tiket/i.test(it.name) ? it.name : 'Tiket ' + it.name}: ${fmtRp(each)} per orang, ${pax} orang ${fmtRp(each * pax)}` };
  }
  if (st.cost) {
    const sum = st.cost.per === 'orang' ? st.cost.amt * pax : st.cost.amt;
    const unit = st.cost.per === 'orang' ? `${fmtRp(st.cost.amt)} per orang, ${pax} orang ${fmtRp(sum)}` : fmtRp(sum);
    // Biaya opsional ditampilkan tetapi tidak dijumlah, supaya total tidak membengkak oleh pilihan tambahan.
    return { sum: st.cost.opt ? 0 : sum, text: `${st.cost.label ? st.cost.label[0].toUpperCase() + st.cost.label.slice(1) + ' ' : ''}${unit}` };
  }
  return null;
}
function renderItin(refocus) {
  const box = $('#itinBox');
  const it = state.data?.tips?.itin;
  if (!box || !it?.days?.length) return;
  const dates = it.days.map((x) => x.date);
  // Saat perjalanan berlangsung, jadwal langsung membuka hari ini; sebelum itu hari pertama.
  const now = new Date();
  const todayIso = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  if (!dates.includes(itinDay)) itinDay = dates.includes(todayIso) ? todayIso : dates[0];
  const dayData = it.days.find((x) => x.date === itinDay);
  const pax = tixPax();
  const plan = state.data.tips.plan;
  const lvl = plan?.days?.find((x) => x.date === itinDay)?.level;
  const costs = dayData.stops.map((st) => itinCost(st, itinDay, pax));
  // Parkir dihitung per motor (bukan per orang) dan hanya bila tarifnya ada sumbernya.
  const parkTxt = (p) => p && (p.amt ? `Parkir motor ${fmtRp(p.amt)}${p.note ? ', ' + p.note : ''}` : `Parkir motor: ${p.note}`);
  const parkSum = dayData.stops.reduce((t, st) => t + (st.park?.amt || 0), 0);
  const total = costs.reduce((t, c) => t + (c?.sum || 0), 0) + parkSum;
  const [wd, rest] = dayShort(itinDay).split(', ');
  box.innerHTML = `<h2 class="stay__city" id="itinTitle">${esc(it.title)}</h2>
    ${it.base ? `<p class="plan__head">${esc(it.base)}</p>` : ''}
    <p class="plan__hint">${esc(it.note)}</p>
    <div class="plan__dates tix__dates" role="radiogroup" aria-label="Hari jadwal">${dates.map((iso) => {
      const [w, r] = dayShort(iso).split(', ');
      return `<button type="button" class="plan__date" role="radio" aria-checked="${iso === itinDay}" data-plan="itinday" data-val="${iso}"><span class="plan__wd">${esc(w)}</span><span class="plan__dn">${esc(r || '')}</span></button>`;
    }).join('')}</div>
    <div class="plan__card itin__day">
      <p class="plan__head">${esc(wd)}, ${esc(rest || '')}${lvl ? ` · ${esc(lvl[0].toUpperCase() + lvl.slice(1))}` : ''}</p>
      <h3 class="itin__theme">${esc(dayData.theme)}</h3>
      ${lvl && plan.advice?.[lvl] ? `<p class="plan__hint">${esc(plan.advice[lvl])}</p>` : ''}
      <ol class="itin__list">${dayData.stops.map((st, i) => `
        <li class="itin__stop">
          <span class="itin__time">${esc(st.t)}</span>
          <span class="spot__body"><b>${esc(st.name)}</b>
            ${st.note ? `<span class="tips__tip">${esc(st.note)}</span>` : ''}
            ${costs[i] ? `<span class="guide__price">${esc(costs[i].text)}</span>` : ''}
            ${st.park ? `<span class="tips__tip">${esc(parkTxt(st.park))}</span>` : ''}
            ${st.lat != null ? `<span class="spot__acts"><a class="btn btn--ghost btn--sm" href="${esc(guideMaps({ name: st.name, ...st }))}" target="_blank" rel="noopener noreferrer">Maps</a>${st.tix ? `<button type="button" class="btn btn--ghost btn--sm" data-plan="tix" data-val="${esc(st.tix)}">Tiket</button>` : ''}</span>` : ''}
          </span>
        </li>`).join('')}</ol>
      <p class="plan__total"><span>Tercatat untuk ${pax} orang</span><b>${fmtRp(total)}</b></p>
      <p class="plan__hint">Tiket, makan, dan parkir motor yang tarifnya tercatat di sumber; belum termasuk bensin, parkir yang tarifnya belum ada, makan yang harganya per menu, dan oleh-oleh. Jumlah orang ikut pengaturan di bagian Tiket.</p>
      ${dayData.alt ? `<p class="plan__hint"><b>Catatan:</b> ${esc(dayData.alt)}</p>` : ''}
    </div>
    ${it.moto?.length ? `<p class="plan__head">Tips naik motor</p><ul class="buy__list">${it.moto.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
  if (refocus) $(refocus, box)?.focus({ preventScroll: true });
}

// Foto tempat dari Wikimedia Commons (lisensi bebas), dengan nama fotografer dan lisensinya sesuai syarat lisensi.
// Tempat tanpa foto berlisensi bebas tidak diberi gambar pengganti supaya tidak menyesatkan.
// Beberapa foto per tempat dalam galeri geser (scroll-snap), tanpa pustaka tambahan dan tetap bisa digulir dengan keyboard.
function placeFig(ph, name, i, n) {
  return `<figure class="place__fig"><img class="place__img" src="${esc(ph.thumb)}" alt="Foto ${i + 1} dari ${n}: ${esc(ph.alt || name)}" loading="lazy" decoding="async">
    <figcaption class="place__cap">${n > 1 ? `${i + 1}/${n} ` : ''}Foto${ph.alt ? ` ${esc(ph.alt)}` : ''}: <a href="${esc(ph.page)}" target="_blank" rel="noopener noreferrer">${esc(ph.author || 'Wikimedia Commons')}</a>, ${esc(ph.license || 'Wikimedia Commons')}</figcaption></figure>`;
}
function placePhoto(p) {
  const list = (p.photos?.length ? p.photos : p.photo ? [p.photo] : []).filter((x) => x?.thumb);
  if (!list.length) return '';
  if (list.length === 1) return placeFig(list[0], p.name, 0, 1);
  return `<div class="place__gal" role="group" aria-roledescription="galeri" aria-label="${list.length} foto ${esc(p.name)}, geser ke samping" tabindex="0">${list.map((ph, i) => placeFig(ph, p.name, i, list.length)).join('')}</div>
    <span class="place__hint" aria-hidden="true">Geser untuk ${list.length} foto</span>`;
}
// Foto lebih banyak di Google Images: hanya tautan keluar, karena foto hasil pencarian milik orang lain tidak boleh disalin ke aplikasi.
// Foto dan video pengunjung di platform lain hanya ditautkan, tidak disalin, karena milik pengunggahnya.
// Satu deret tautan pencarian per tempat; Instagram dan Threads bisa meminta masuk akun.
const SOCIAL = [
  ['Google', (q) => 'https://www.google.com/search?tbm=isch&q=' + q],
  ['TikTok', (q) => 'https://www.tiktok.com/search?q=' + q],
  ['Instagram', (q) => 'https://www.instagram.com/explore/search/keyword/?q=' + q],
  ['Threads', (q) => 'https://www.threads.com/search?q=' + q],
];
function socialLinks(p) {
  const q = encodeURIComponent(`${p.name.replace(/\s*\(.*?\)/g, '')} ${p.city === 'malang' ? 'Malang' : 'Batu'}`);
  return `<span class="place__social"><span class="place__social-lbl">Lihat foto dan video orang:</span>${SOCIAL.map(([l, u]) => `<a class="btn btn--ghost btn--sm" href="${esc(u(q))}" target="_blank" rel="noopener noreferrer" aria-label="${l}: foto dan video ${esc(p.name)}">${l}</a>`).join('')}</span>`;
}
function parkLine(pk) {
  if (!pk || (!pk.motor && !pk.mobil && !pk.note)) return '';
  const fee = [pk.motor && `motor ${pk.motor}`, pk.mobil && `mobil ${pk.mobil}`].filter(Boolean).join(', ');
  return `<span class="tips__tip"><b>Parkir:</b> ${esc([fee, pk.note].filter(Boolean).join('. '))}${pk.src ? ` (<a href="${esc(pk.src)}" target="_blank" rel="noopener noreferrer">sumber</a>${pk.srcDate ? ', ' + esc(pk.srcDate) : ''})` : ''}</span>`;
}
// Panduan (kuliner, sarapan, sunrise/sunset, tahun baru): satu kerangka untuk semua kategori supaya cara bacanya sama.
// Peta dibuat per kota karena Batu dan Kota Malang berjarak sekitar 15 km; peta gabungan menumpuk titik tiap kota di satu sudut.
const GUIDE_CITY = { batu: 'Batu', malang: 'Kota Malang' };
const guideUI = { tab: null, city: null };
// Titik patokan abu-abu per kota supaya arah peta terbaca walau kategori hanya punya sedikit tempat.
const GUIDE_REF = { batu: { name: 'Alun-alun Batu', lat: -7.87118, lng: 112.5269 }, malang: { name: 'Alun-alun Malang', lat: -7.98256, lng: 112.63084 } };
const guideMaps = (p) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.approx || p.lat == null ? `${p.name} ${GUIDE_CITY[p.city] || 'Malang'}` : `${p.lat},${p.lng}`);
function guideSVG(rows, label, city) {
  const ref = GUIDE_REF[city];
  const pts = rows.filter(({ p }) => p.lat != null && p.lng != null);
  if (!pts.length) return '';
  // Patokan hanya dipakai bila tidak ada tempat yang praktis sama dengan alun-alun itu sendiri.
  if (ref && !pts.some(({ p }) => Math.hypot(p.lat - ref.lat, p.lng - ref.lng) < 0.0008)) pts.push({ p: { ...ref, short: ref.name }, n: 0, ref: true });
  // Skala dihitung dari sebaran titik kota itu, dengan ruang tepi untuk nama di kiri/kanan titik.
  const W = 320, padX = 24, padY = 30, maxH = 420;
  const lats = pts.map(({ p }) => p.lat), lngs = pts.map(({ p }) => p.lng);
  const top = Math.max(...lats), bottom = Math.min(...lats), left = Math.min(...lngs), right = Math.max(...lngs);
  const k = Math.min((W - padX * 2) / Math.max(right - left, 0.002), (maxH - padY * 2) / Math.max(top - bottom, 0.002));
  const H = Math.round(Math.max((top - bottom) * k + padY * 2, 160));
  const offX = (W - (right - left) * k) / 2;
  const offY = (H - (top - bottom) * k) / 2;
  const pos = pts.map(({ p }) => [offX + (p.lng - left) * k, offY + (top - p.lat) * k]);
  // Tempat yang berjarak beberapa ratus meter bisa bertumpuk; titik yang lebih rapat dari 30 px didorong menjauh
  // sedikit demi sedikit. Posisinya jadi perkiraan, tetapi tautan Maps tetap memakai koordinat asli.
  for (let it = 0; it < 60; it++) {
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1], d = Math.hypot(dx, dy) || 0.01;
      if (d < 30) { const m = (30 - d) / 2, ux = dx / d, uy = dy / d; pos[i][0] -= ux * m; pos[i][1] -= uy * m; pos[j][0] += ux * m; pos[j][1] += uy * m; }
    }
    for (const q of pos) { q[0] = Math.min(Math.max(q[0], 14), W - 14); q[1] = Math.min(Math.max(q[1], 14), H - 14); }
  }
  // Nama ditaruh di sisi pertama yang tidak menabrak titik atau nama lain dan tidak keluar kanvas.
  const SIDES = { r: (x, y, w) => [x + 15, y + 4, 'start', x + 15, y - 8, w], l: (x, y, w) => [x - 15, y + 4, 'end', x - 15 - w, y - 8, w], t: (x, y, w) => [x, y - 16, 'middle', x - w / 2, y - 28, w], b: (x, y, w) => [x, y + 24, 'middle', x - w / 2, y + 12, w], bs: (x, y, w) => [x - 10, y + 26, 'start', x - 10, y + 14, w], ts: (x, y, w) => [x - 10, y - 16, 'start', x - 10, y - 28, w] };
  const boxes = pos.map(([x, y]) => [x - 12, y - 12, 24, 24]);
  // Nilai tabrakan = luas tumpang tindih; keluar kanvas dihitung sangat besar. Bila semua sisi menabrak, dipilih yang paling sedikit.
  const over = (b) => (b[0] < 2 || b[0] + b[2] > W - 2 || b[1] < 2 || b[1] + 14 > H - 2 ? 1e6 : 0)
    + boxes.reduce((t, o) => t + Math.max(0, Math.min(b[0] + b[2], o[0] + o[2]) - Math.max(b[0], o[0])) * Math.max(0, Math.min(b[1] + 14, o[1] + o[3]) - Math.max(b[1], o[1])), 0);
  const labels = pts.map(({ p }, i) => {
    const [x, y] = pos[i];
    const w = String(p.short || p.name).length * 6.3;
    const order = [p.lab, x > W * 0.55 ? 'l' : 'r', 'r', 'l', 't', 'b', 'bs', 'ts'].filter(Boolean);
    let pick = null, best = Infinity;
    for (const sd of order) { const c = SIDES[sd](x, y, w); const v = over([c[3], c[4], c[5], 14]); if (v < best) { best = v; pick = c; } if (!v) break; }
    boxes.push([pick[3], pick[4], pick[5], 14]);
    return pick;
  });
  return `<svg class="spot__map" viewBox="0 0 ${W} ${H}" role="group" aria-label="Peta ${esc(label)}">
    <rect class="spot__bg" x="0" y="0" width="${W}" height="${H}" rx="10"/>
    ${pts.map(({ p, n, ref: isRef }, i) => {
      const [x, y] = pos[i];
      const [lx, ly, anchor] = labels[i];
      if (isRef) return `<g aria-hidden="true"><rect class="spot__ref" x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2"/><text class="spot__area" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(p.name)}</text></g>`;
      const slot = SPOT_SLOT[p.slot] ? p.slot : 'siang';
      return `<a href="${esc(guideMaps(p))}" target="_blank" rel="noopener noreferrer" aria-label="${n}. ${esc(p.name)}, buka di Google Maps">
        <circle class="spot__dot spot__dot--${slot}" cx="${x}" cy="${y}" r="11"/>
        <text class="spot__num spot__num--${slot}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${n}</text>
        <text class="spot__lbl" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(p.short || p.name)}</text></a>`;
    }).join('')}
  </svg>`;
}
function renderGuide(refocus) {
  const box = $('#guideBox');
  const gd = state.data?.tips?.guide;
  if (!box || !gd?.tabs?.length) return;
  const tab = gd.tabs.find((t) => t.id === guideUI.tab) || gd.tabs[0];
  const cities = Object.keys(GUIDE_CITY).filter((c) => tab.items.some((p) => p.city === c));
  const city = cities.includes(guideUI.city) ? guideUI.city : cities[0];
  // Nomor tetap per kategori (bukan per kota) supaya nomor di peta dan daftar tidak berubah saat ganti kota.
  const rows = tab.items.map((p, i) => ({ p, n: i + 1 })).filter(({ p }) => !cities.length || p.city === city);
  const line = (lbl, v) => v ? `<span class="tips__tip"><b>${esc(lbl)}:</b> ${esc(v)}</span>` : '';
  box.innerHTML = `<h2 class="stay__city" id="guideTitle">${esc(gd.title)}</h2>
    <p class="plan__hint">${esc(gd.note)}</p>
    <div class="plan__opts" role="radiogroup" aria-label="Kategori panduan">${gd.tabs.map((t) =>
      `<button type="button" class="plan__opt" role="radio" aria-checked="${t.id === tab.id}" data-plan="guidetab" data-val="${esc(t.id)}">${esc(t.label)}</button>`).join('')}</div>
    ${tab.note ? `<p class="plan__hint">${esc(tab.note)}</p>` : ''}
    ${cities.length > 1 ? `<div class="plan__opts" role="radiogroup" aria-label="Kota">${cities.map((c) =>
      `<button type="button" class="plan__opt" role="radio" aria-checked="${c === city}" data-plan="guidecity" data-val="${c}">${esc(GUIDE_CITY[c])}</button>`).join('')}</div>` : ''}
    ${guideSVG(rows, `${tab.label}${city ? ', ' + GUIDE_CITY[city] : ''}`, city)}
    <ol class="spot__list">${rows.map(({ p, n }) => `
      <li class="spot__item">
        <span class="spot__badge spot__dot--${SPOT_SLOT[p.slot] ? p.slot : 'siang'}" aria-hidden="true">${n}</span>
        <span class="spot__body">${placePhoto(p)}<b>${esc(p.name)}${p.approx ? ' (titik perkiraan)' : ''}</b>
          ${p.sub ? `<span class="tips__tip">${esc(p.sub)}</span>` : ''}
          ${p.price ? `<span class="guide__price">${esc(p.price)}</span>` : ''}
          ${line('Jam', p.hours)}${parkLine(p.park)}${line('Tips', p.tip)}
          ${p.src ? `<span class="tips__tip">Sumber: <a href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${esc(p.srcLabel || new URL(p.src).hostname.replace(/^www\./, ''))}</a>${p.srcDate ? `, ${esc(p.srcDate)}` : ''}</span>` : ''}</span>
        <span class="spot__acts"><a class="btn btn--ghost btn--sm" href="${esc(guideMaps(p))}" target="_blank" rel="noopener noreferrer">Maps</a></span>${socialLinks(p)}
      </li>`).join('')}</ol>
    ${tab.tips?.length ? `<p class="plan__head">Tips</p><ul class="buy__list">${tab.tips.map((x) => `<li>${esc(x.text)}${x.src ? ` (<a href="${esc(x.src)}" target="_blank" rel="noopener noreferrer">sumber</a>${x.srcDate ? `, ${esc(x.srcDate)}` : ''})` : ''}</li>`).join('')}</ul>` : ''}`;
  if (refocus) $(refocus, box)?.focus({ preventScroll: true });
}

// Pilihan perencana disimpan di perangkat ini saja, supaya tidak perlu memilih ulang saat membuka lagi.
const PLAN_KEY = 'amrihek.rencanaBatu';
function planState() {
  const v = read(PLAN_KEY, {});
  return { day: v.day || null, from: v.from || null, places: Array.isArray(v.places) ? v.places : [] };
}
function setPlan(kind, val) {
  if (kind === 'tixpick') return pickTix(val, false);
  if (kind === 'tix') return pickTix(val, true);
  if (kind === 'itinday') { itinDay = val; return renderItin(`[data-plan="itinday"][data-val="${val}"]`); }
  if (kind === 'guidetab') { guideUI.tab = val; guideUI.city = null; return renderGuide(`[data-plan="guidetab"][data-val="${val}"]`); }
  if (kind === 'guidecity') { guideUI.city = val; return renderGuide(`[data-plan="guidecity"][data-val="${val}"]`); }
  if (kind === 'spotview') { spotView = SPOT_VIEWS[val] ? val : 'semua'; return renderSpots(`[data-plan="spotview"][data-val="${val}"]`); }
  const s = planState();
  // Tanggal tiket dan jumlah orang dipakai juga oleh perencana, jadi keduanya digambar ulang dan fokus dikembalikan ke tombolnya.
  if (kind === 'tixday' || kind === 'pax') {
    if (kind === 'tixday') { s.day = val; try { localStorage.setItem(PLAN_KEY, JSON.stringify(s)); } catch {} }
    else try { localStorage.setItem(PAX_KEY, JSON.stringify(Math.min(20, Math.max(1, tixPax() + Number(val))))); } catch {}
    renderPlan();
    renderTix();
    renderSpots();
    renderItin();
    const again = $(`#tixBox [data-plan="${kind}"][data-val="${val}"]`);
    return (again && !again.disabled ? again : $('#tixBox .tix__count'))?.focus({ preventScroll: true });
  }
  if (kind === 'day') s.day = s.day === val ? null : val;
  if (kind === 'from') s.from = s.from === val ? null : val;
  if (kind === 'place') s.places = s.places.includes(val) ? s.places.filter((x) => x !== val) : [...s.places, val];
  if (kind === 'reset') { s.day = null; s.from = null; s.places = []; }
  try { localStorage.setItem(PLAN_KEY, JSON.stringify(s)); } catch {}
  renderPlan(kind === 'reset' ? null : `[data-plan="${kind}"][data-val="${val}"]`);
  if (kind === 'day' || kind === 'reset') { renderTix(); renderSpots(); }
}
function renderPlan(refocus) {
  const box = $('#planBox');
  const pl = state.data?.tips?.plan;
  if (!box || !pl) return;
  const t = state.data.tips;
  const s = planState();
  const day = pl.days.find((d) => d.date === s.day);
  const from = pl.origins.find((o) => o.id === s.from);
  const picked = t.places.filter((p) => s.places.includes(p.id));
  const dayLabel = (iso) => fmtPlanDay.format(new Date(iso + 'T00:00:00'));
  const btn = (kind, val, label, on, cls = '', role = 'radio') =>
    `<button type="button" class="${cls}" role="${role}" ${role === 'radio' ? `aria-checked="${on}"` : `aria-pressed="${on}"`} data-plan="${kind}" data-val="${esc(val)}">${label}</button>`;
  const out = [];
  if (day) out.push(`<div class="plan__card plan__card--${esc(day.level)}">
      <p class="plan__head"><span class="tips__lvl">${esc(TIPS_LVL[day.level])}</span> ${esc(dayLabel(day.date))} (perkiraan)</p>
      <p>${esc(pl.advice[day.level])}</p>
      <p class="plan__like">${/^Tidak ada data/.test(day.like) ? '' : 'Mirip '}${esc(day.like)}</p></div>`);
  if (from) out.push(`<div class="plan__card"><p class="plan__head">Rute dari ${esc(from.label)}</p><p>${esc(from.text)}</p></div>`);
  if (picked.length) out.push(`<div class="plan__card"><p class="plan__head">Tempat pilihan Anda</p><ul class="plan__places">${picked.map((p) => `
      <li><b>${esc(p.name)}</b>${p.when ? ` <span class="plan__when">${esc(p.when)}</span>` : ''}<span class="tips__tip">${esc(p.tip)}</span>${tixFrom(p.id)}</li>`).join('')}</ul></div>`);
  // Total tiket masuk termurah untuk tempat pilihan di tanggal pilihan. Hanya angka yang pasti dijumlah;
  // tempat tanpa harga pasti disebut terpisah supaya total tidak terlihat lengkap padahal belum.
  if (day && picked.length && t.tickets?.dates?.includes(day.date)) {
    const pax = tixPax();
    const rows = picked.map((p) => {
      const g = tixGroup(p.id);
      const it = g && tixCheapest(g, day.date);
      return { p, it, n: it ? rpNum(tixVal(g, it, day.date)) : null };
    });
    const known = rows.filter((r) => r.n);
    const sum = known.reduce((a, r) => a + r.n * pax, 0);
    const rest = rows.filter((r) => !r.n).map((r) => r.p.name);
    // Varian yang harganya belum pasti tapi biasanya lebih murah (contoh tiket masuk Selecta) disebut, supaya total tidak dikira mentok.
    const maybe = rows.flatMap((r) => {
      const g = tixGroup(r.p.id);
      if (!g || !r.n) return [];
      const alt = g.items.filter((it) => it.main !== false && tixVal(g, it, day.date) == null && tixBase(it) < r.n);
      return alt.length ? [`${r.p.name} ${alt[0].name.toLowerCase()} biasanya ${fmtRp(tixBase(alt[0]))}`] : [];
    });
    if (known.length) out.push(`<div class="plan__card"><p class="plan__head">Tiket masuk termurah, ${pax} orang, ${esc(dayLabel(day.date))}</p>
      <ul class="plan__sum">${known.map((r) => `<li><span>${esc(r.p.name)}: ${esc(r.it.name)}</span><b>${esc(fmtRp(r.n * pax))}</b></li>`).join('')}</ul>
      <p class="plan__total"><span>Total</span><b>${esc(fmtRp(sum))}</b></p>
      ${maybe.length ? `<p class="plan__hint">Bisa lebih murah, harga tanggal ini belum pasti: ${esc(maybe.join('; '))}.</p>` : ''}
      ${rest.length ? `<p class="plan__hint">Belum dihitung (harga belum pasti atau tiket di loket/tur): ${esc(rest.join(', '))}.</p>` : ''}</div>`);
  }
  if (out.length) out.push('<p class="plan__park"><b>Parkir:</b> minta karcis resmi; jukir tanpa rompi tidak resmi dan tanpa karcis jangan bayar.</p>');
  box.innerHTML = `
    <fieldset class="plan__q"><legend>1. Kapan ke Batu?</legend>
      <div class="plan__dates" role="radiogroup" aria-label="Tanggal kunjungan">${pl.days.map((d) => {
        const [wd, rest] = dayLabel(d.date).split(', ');
        return btn('day', d.date, `<span class="plan__wd">${esc(wd)}</span><span class="plan__dn">${esc(rest || '')}</span><span class="plan__lv">${esc(TIPS_LVL[d.level])}</span>`, s.day === d.date, `plan__date plan__date--${esc(d.level)}`);
      }).join('')}</div>
      <p class="plan__hint">${esc(pl.note)}</p>
    </fieldset>
    <fieldset class="plan__q"><legend>2. Berangkat dari mana?</legend>
      <div class="plan__opts" role="radiogroup" aria-label="Titik berangkat">${pl.origins.map((o) => btn('from', o.id, esc(o.label), s.from === o.id, 'plan__opt')).join('')}</div>
    </fieldset>
    <fieldset class="plan__q"><legend>3. Mau ke mana? <span class="plan__hint">boleh pilih beberapa</span></legend>
      <div class="plan__opts">${t.places.map((p) => btn('place', p.id, esc(p.name), s.places.includes(p.id), 'plan__opt', 'button')).join('')}</div>
    </fieldset>
    <div class="plan__out" aria-live="polite">${out.length ? out.join('') + '<button type="button" class="btn btn--ghost btn--sm" data-plan="reset" data-val="">Ulangi pilihan</button>' : '<p class="plan__empty">Pilih tanggal, titik berangkat, atau tempat wisata. Saran muncul di sini.</p>'}</div>`;
  // Tanggal terpilih digeser ke dalam pandangan, karena baris tanggal bisa digeser ke samping.
  $('.plan__date[aria-checked="true"]', box)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (refocus) $(refocus, box)?.focus({ preventScroll: true });
}

// Pemilih tiket: satu tempat wisata tampil penuh (isi paket, aturan, peringatan) supaya tidak perlu membuka aplikasi tiket.
// Harga mengikuti tanggal yang dipilih (25 Des sampai 5 Jan): tiap tanggal punya jenis hari "k" (hari kerja) atau "l" (libur),
// dan tiap varian punya harga k dan l. "x" = tidak dijual, kosong = belum pasti. Tanggal dipakai bersama dengan perencana.
const TIX_KEY = 'amrihek.tiketBatu';
const PAX_KEY = 'amrihek.jumlahOrang';
const rpNum = (v) => (v && v !== 'x' ? Number(String(v).replace(/\D/g, '')) || Infinity : Infinity);
const fmtRp = (n) => 'Rp' + n.toLocaleString('id-ID');
function tixGroup(place) { return state.data?.tips?.tickets?.groups?.find((g) => g.place === place); }
// Tanggal tiket = tanggal perencana bila ada di jendela tanggal, selain itu tanggal pertama, supaya harga selalu untuk satu hari nyata.
function tixDay() {
  const tk = state.data?.tips?.tickets;
  const day = planState().day;
  return tk?.dates?.includes(day) ? day : tk?.dates?.[0];
}
function tixPax() { const n = Number(read(PAX_KEY, 0)); return n >= 1 && n <= 20 ? n : state.data?.tips?.tickets?.pax || 2; }
function tixKind(g, day) { return state.data?.tips?.tickets?.cal?.[g.cal || 'tk']?.[day] || 'k'; }
// Harga satu varian di tanggal itu: angka, 'x' (tidak dijual), atau null (belum pasti).
function tixVal(g, it, day) { const v = tixKind(g, day) === 'l' ? it.l : it.k; return v ?? null; }
const tixBase = (it) => Math.min(rpNum(it.price), rpNum(it.tk), rpNum(it.k));
// Tiket masuk termurah yang pasti dijual di tanggal itu; varian samping (main:false) tidak dihitung.
function tixCheapest(g, day) {
  const sold = g.items.filter((it) => it.main !== false && rpNum(tixVal(g, it, day)) < Infinity);
  return sold.length ? sold.reduce((m, it) => (rpNum(tixVal(g, it, day)) < rpNum(tixVal(g, m, day)) ? it : m)) : null;
}
const dayShort = (iso) => fmtPlanDay.format(new Date(iso + 'T00:00:00'));
function tixFrom(place) {
  const g = tixGroup(place);
  if (!g) return '';
  const day = tixDay();
  const it = tixCheapest(g, day);
  const pax = tixPax();
  const label = it
    ? `Masuk mulai ${fmtRp(rpNum(tixVal(g, it, day)))}/orang, ${pax} orang ${fmtRp(rpNum(tixVal(g, it, day)) * pax)}`
    : 'Harga tanggal ini belum pasti';
  return `<button type="button" class="plan__tixlink" data-plan="tix" data-val="${esc(place)}">${esc(label)}, lihat ${g.items.length} varian</button>`;
}
function tixItemHTML(g, it, day, pax, best) {
  const v = tixVal(g, it, day);
  const src = `<span class="tix__src">${esc(g.src || 'tiket.com')}</span>`;
  const na = v === 'x';
  let price;
  let note = '';
  if (na) {
    price = '<span class="tix__na">Tidak dijual</span>';
    const other = tixKind(g, day) === 'l' ? it.k : it.l;
    if (rpNum(other) < Infinity) note = `<span class="tix__up">Hanya dijual di ${tixKind(g, day) === 'l' ? 'hari kerja' : 'hari libur'}</span>`;
  } else if (v == null) {
    // Sumber tidak menyebut harga tanggal ini: tampilkan harga biasa sebagai patokan, jangan pura-pura sudah dicek.
    const base = tixBase(it);
    price = Number.isFinite(base) ? `<span class="tix__src">harga biasa</span> ${esc(fmtRp(base))}` : '<span class="tix__na">Belum ada harga</span>';
    note = '<span class="tix__up">Harga tanggal ini belum pasti, siapkan lebih</span>';
  } else {
    const n = rpNum(v);
    // Harga normal dicoret hanya bila memang lebih mahal; harga normal hari kerja di samping harga libur yang lebih tinggi akan menyesatkan.
    price = `${src} ${esc(v)}${rpNum(it.normal) > n && rpNum(it.normal) < Infinity ? ` <s>${esc(it.normal)}</s>` : ''}`;
    if (pax > 1) note = `<span class="tix__pax">${pax} orang ${esc(fmtRp(n * pax))}</span>`;
    const kv = rpNum(it.k);
    if (tixKind(g, day) === 'l' && kv < n) note += `<span class="tix__up">Naik dari ${esc(fmtRp(kv))} di hari kerja</span>`;
  }
  if (best) note = '<span class="tix__best">Paling murah tanggal ini</span>' + note;
  return `<li class="tix__item${na ? ' tix__item--na' : ''}">
    <span class="tix__name">${esc(it.name)}</span>
    <span class="tix__price">${price}</span>
    ${it.inc ? `<span class="tix__inc">${esc(it.inc)}</span>` : ''}
    ${it.warn ? `<span class="tix__warn">${esc(it.warn)}</span>` : ''}
    ${note}
  </li>`;
}
function renderTix(scroll) {
  const box = $('#tixBox');
  const tk = state.data?.tips?.tickets;
  if (!box || !tk) return;
  const g = tk.groups.find((x) => x.place === read(TIX_KEY, null)) || tk.groups[0];
  const day = tixDay();
  const pax = tixPax();
  // Yang tidak dijual turun ke bawah (urutan lain tetap) dan termurah ditandai, supaya yang bisa dibeli terbaca lebih dulu.
  const items = [...g.items].sort((a, b) => (tixVal(g, a, day) === 'x') - (tixVal(g, b, day) === 'x'));
  const sold = items.filter((it) => rpNum(tixVal(g, it, day)) < Infinity);
  const cheap = sold.length > 1 ? sold.reduce((m, it) => (rpNum(tixVal(g, it, day)) < rpNum(tixVal(g, m, day)) ? it : m)) : null;
  const gone = items.length - items.filter((it) => tixVal(g, it, day) !== 'x').length;
  const kind = tixKind(g, day);
  box.innerHTML = `<h3 class="stay__city" id="tixTitle">${esc(tk.title)}</h3>
    <p class="plan__hint">${esc(tk.note)}</p>
    ${tk.dates?.length ? `<div class="plan__dates tix__dates" role="radiogroup" aria-label="Tanggal tiket">${tk.dates.map((iso) => {
      const [wd, rest] = dayShort(iso).split(', ');
      return `<button type="button" class="plan__date" role="radio" aria-checked="${iso === day}" data-plan="tixday" data-val="${iso}"><span class="plan__wd">${esc(wd)}</span><span class="plan__dn">${esc(rest || '')}</span></button>`;
    }).join('')}</div>` : ''}
    <div class="tix__pax-row">
      <span id="paxLbl">Jumlah orang</span>
      <button type="button" class="tix__step" data-plan="pax" data-val="-1" aria-label="Kurangi orang" ${pax <= 1 ? 'disabled' : ''}>&minus;</button>
      <output class="tix__count" aria-labelledby="paxLbl" aria-live="polite">${pax}</output>
      <button type="button" class="tix__step" data-plan="pax" data-val="1" aria-label="Tambah orang" ${pax >= 20 ? 'disabled' : ''}>+</button>
    </div>
    <div class="plan__opts tix__places" role="radiogroup" aria-label="Tempat wisata">${tk.groups.map((x) =>
      `<button type="button" class="plan__opt" role="radio" aria-checked="${x === g}" data-plan="tixpick" data-val="${esc(x.place)}">${esc(x.name)}</button>`).join('')}</div>
    <div class="tix__panel">
      <p class="plan__head">${esc(g.name)}${g.hours ? ` <span class="plan__hint">Jam buka ${esc(g.hours)}</span>` : ''}</p>
      <p class="tix__season"><b>${esc(dayShort(day))}: harga ${kind === 'l' ? 'libur' : 'hari kerja'}.</b> ${esc(g.dateNote || tk.calNote?.[g.cal || 'tk'] || '')}</p>
      ${gone ? `<p class="plan__hint">${items.length - gone} dari ${items.length} varian dijual tanggal ini.</p>` : ''}
      <ul class="tix__list">${items.map((it) => tixItemHTML(g, it, day, pax, it === cheap)).join('')}</ul>
      ${g.rules?.length ? `<ul class="tix__rules">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      <div class="tix__links">
        ${g.url ? `<a class="btn btn--ghost btn--sm" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">Buka di Traveloka</a>` : ''}
        ${g.tkUrl ? `<a class="btn btn--ghost btn--sm" href="${esc(g.tkUrl)}?date=${esc(day)}" target="_blank" rel="noopener noreferrer">Buka di tiket.com (${esc(dayShort(day))})</a>` : ''}
      </div>
    </div>
    ${tk.picks?.length ? `<details class="tips__more"><summary>Bingung pilih? (${tk.picks.length})</summary><ul class="tix__rules">${tk.picks.map((x) => `<li><b>${esc(x.q)}:</b> ${esc(x.a)}</li>`).join('')}</ul></details>` : ''}
    ${tk.rules?.length ? `<details class="tips__more"><summary>Aturan tiket yang berlaku umum (${tk.rules.length})</summary><ul class="tix__rules">${tk.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></details>` : ''}`;
  // Baris tanggal dan tempat bisa digeser ke samping; pilihan aktif selalu dibawa ke dalam pandangan.
  $('.tix__places [aria-checked="true"]', box)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('.tix__dates [aria-checked="true"]', box)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (scroll) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function pickTix(place, scroll) {
  try { localStorage.setItem(TIX_KEY, JSON.stringify(place)); } catch {}
  renderTix(scroll);
  if (!scroll) $(`[data-plan="tixpick"][data-val="${place}"]`, $('#tixBox'))?.focus({ preventScroll: true });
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
  // Ratusan aplikasi menjadi tembok tombol di HP, jadi tampilkan 12 dulu dan sisanya lewat tombol.
  const FOLD = 12;
  const shown = state.followAll ? apps : apps.slice(0, FOLD);
  $('#followList').innerHTML = apps.length
    ? shown.map((a) => `<button type="button" class="chip" data-follow="${esc(a)}" aria-pressed="${!muted.has(a)}"><span class="chip__mark" aria-hidden="true"></span>${esc(a)}</button>`).join('')
      + (apps.length > FOLD ? `<button type="button" class="btn btn--ghost follow__more" data-act="follow-more" aria-expanded="${!!state.followAll}">${state.followAll ? 'Ringkas daftar' : `Tampilkan semua ${apps.length} aplikasi`}</button>` : '')
    : '<p class="hint">Daftar aplikasi muncul setelah data termuat.</p>';
  $('#followCount').textContent = apps.length ? `${apps.length - muted.size} dari ${apps.length} diikuti` : '';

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
    return `<section class="src"><h2>${flapHTML(k)}${c.label}</h2><ul>${items.map((s) =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.app)}<span>${esc(new URL(s.url).hostname.replace('www.', ''))}</span></a></li>`).join('')}</ul></section>`;
  }).join('');
}

/* ---------- Kabar otomatis ---------- */
const feed = { data: null, error: null, loading: false, cat: 'all', big: false, route: false, newIds: new Set(), at: 0 };
const relTime = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });
// Versi ringkas supaya sumber dan waktu muat satu baris di HP.
function ago(iso) {
  const min = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (min < 1) return 'baru saja';
  if (min < 60) return `${min} mnt lalu`;
  if (min < 1440) return `${Math.round(min / 60)} jam lalu`;
  return `${Math.round(min / 1440)} hari lalu`;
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
    it.big ? '<span class="tag tag--big">Besar</span>' : '',
    it.route ? `<span class="tag tag--route">${esc(it.route)}</span>` : '',
  ].join('');
  return `<li class="row"><a class="feed__link" href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">
    <span class="row__flap">${flapHTML(it.category)}</span>
    <span>
      <span class="feed__src"><span class="feed__name">${esc(it.source || 'Sumber berita')}</span> · <span class="feed__time">${esc(ago(it.publishedAt))}</span></span>
      <span class="feed__title">${esc(it.title)}</span>
      ${tags ? `<span class="feed__tags">${tags}</span>` : ''}
    </span>
  </a></li>`;
}

// Threads tidak punya akses baca publik tanpa izin aplikasi, jadi isinya dibuka lewat tombol pencarian, bukan ditarik ke app.
const SOCIAL_Q = {
  all: ['kode promo hari ini', 'promo 12.12'],
  pesawat: ['promo tiket pesawat', 'tiket pesawat Merauke'],
  kereta: ['tiket go show kereta', 'promo tiket kereta', 'promo Whoosh'],
  bus: ['promo tiket bus', 'promo DAMRI'],
  makanan: ['promo GoFood', 'promo GrabFood'],
  ayce: ['promo buffet Malang', 'promo buffet Bali', 'all you can eat promo'],
  minuman: ['promo kopi', 'promo Mixue'],
  barang: ['kode voucher Shopee', 'promo Tokopedia'],
  pakaian: ['promo baju diskon', 'diskon sepatu'],
  hiburan: ['promo Jatim Park', 'promo wisata Jogja', 'promo Baturraden', 'promo bioskop'],
  penginapan: ['promo hotel Purwokerto', 'promo hotel Malang', 'promo hotel Jogja', 'promo hotel Cilacap'],
};
function renderSocial() {
  const qs = SOCIAL_Q[feed.cat] || SOCIAL_Q.all;
  $('#socialLinks').innerHTML = '<span class="social__lbl">Cari juga di Threads</span>' + qs.map((q) =>
    `<a href="https://www.threads.com/search?q=${encodeURIComponent(q)}&serp_type=default" target="_blank" rel="noopener noreferrer">${esc(q)}</a>`).join('');
}

function renderFeed() {
  renderSocial();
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
      box.innerHTML = `<div class="loading" aria-hidden="true">${Object.keys(CAT).slice(0, 4).map((k) => flapHTML(k)).join('')}</div><p>Menarik kabar promo terbaru…</p>`;
    }
    return;
  }
  const t = new Date(feed.data.fetchedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  const failed = (feed.data.failed || []).map((c) => CAT[c]?.label).filter(Boolean);
  meta.innerHTML = `${feed.data.items.length} kabar · ditarik ${esc(t)} WIB${n ? ` · <strong>${n} baru</strong>` : ''}${failed.length ? ` · gagal: ${esc(failed.join(', '))}` : ''}${feed.error ? ' · pembaruan terakhir gagal' : ''}`;
  const list = feed.data.items
    .filter((it) => feed.cat === 'all' || (feed.cat === 'shopee' ? isShopee(it) : it.category === feed.cat))
    .filter((it) => !feed.big || it.big)
    .filter((it) => !feed.route || it.route);
  rows.innerHTML = list.map(feedRowHTML).join('');
  const label = (feed.cat === 'all' ? '' : ' ' + catName(feed.cat)) + (feed.big ? ' besar' : '') + (feed.route ? ' untuk rute Anda' : '');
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
  $('#dFlap').outerHTML = flapHTML(p.category).replace('<span class="flap', '<span id="dFlap" class="flap');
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
    : p.auto
      ? 'Masuk otomatis dari berita promo, belum dicek manual. Buka sumber dan cek syarat di aplikasinya sebelum dipakai.'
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
  const view = ['papan', 'malang', 'kabar', 'pantau', 'sumber'].includes(v) ? v : 'papan';
  $$('.view').forEach((s) => { s.hidden = s.id !== 'view-' + view; });
  $$('.tabs__link').forEach((a) => { if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view === 'pantau') renderWatch();
}

/* ---------- Tema ---------- */
function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}
function applyThemeMeta() {
  const dark = currentTheme() === 'dark';
  $$('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#15171F' : '#FBF7F1'));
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
  $('#catSeg').innerHTML = segHTML('data-cat');
  $('#feedSeg').innerHTML = segHTML('data-fcat');
  $$('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    state.cat = b.dataset.cat;
    $$('[data-cat]').forEach((x) => x.setAttribute('aria-checked', x === b));
    renderBoard();
  }));
  // Saklar cepat: promo besar dan rute saya, terpisah untuk Papan dan Kabar.
  $$('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
    const [scope, key] = b.dataset.toggle.split('.');
    const obj = scope === 'feed' ? feed : state;
    obj[key] = !obj[key];
    b.setAttribute('aria-pressed', obj[key]);
    scope === 'feed' ? renderFeed() : renderBoard();
  }));
  $('.seg').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const btns = $$('[data-cat]'); const i = btns.indexOf(document.activeElement);
    const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
    n.focus(); n.click();
  });
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; renderBoard(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderBoard(); });
  $('#expiredBtn').addEventListener('click', () => { state.showExpired = !state.showExpired; renderBoard(); });
  $('#refreshBtn').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true; b.textContent = 'Memuat…';
    await Promise.all([loadData(true), loadFeed()]);
    b.disabled = false; b.textContent = 'Perbarui';
    if (!state.error) toast('Papan dan kabar sudah terbaru');
  });

  // Foto yang gagal dimuat (offline pertama kali, server foto sibuk) disembunyikan, supaya tidak tampil kotak kosong.
  document.addEventListener('error', (e) => { if (e.target.matches?.('.place__img')) e.target.closest('figure').hidden = true; }, true);

  document.addEventListener('click', (e) => {
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      copyCode(cp.dataset.copy, cp.previousElementSibling).then((ok) => {
        if (!ok) return;
        cp.textContent = 'Tersalin';
        setTimeout(() => { cp.textContent = 'Salin'; }, 1600);
      });
      return;
    }
    const plan = e.target.closest('[data-plan]');
    if (plan) return setPlan(plan.dataset.plan, plan.dataset.val);
    const row = e.target.closest('.row__btn') || (!e.target.closest('a, button, input, select, .row__code') && e.target.closest('[data-row]'));
    if (row) return openDetail(row.dataset.id || row.dataset.row);
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'retry') loadData();
    if (act === 'feed-retry') loadFeed();
    if (act === 'follow-more') { state.followAll = !state.followAll; renderWatch(); }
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

  $('#dCopy').addEventListener('click', () => copyCode(current.code, $('#dCode')));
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

  $('#addBtn').addEventListener('click', () => { $('#addDlg').showModal(); $('#addForm [name=category]').value = CAT[state.cat] ? state.cat : 'kereta'; });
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
    if (document.hidden) return;
    if (Date.now() - feed.at > FEED_EVERY) loadFeed();
    if (Date.now() - (state.loadedAt || 0) > FEED_EVERY) loadData(true);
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
  addEventListener('online', () => { net(); loadData(true); loadFeed(); });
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
  // Papan dan kabar dimuat ulang sendiri tiap 10 menit selama app terbuka, jadi pengguna tidak perlu menyegarkan halaman.
  setInterval(() => { loadFeed(); loadData(true); }, FEED_EVERY);
  syncStateToSW();
  notifyOnOpen();
}
start();
