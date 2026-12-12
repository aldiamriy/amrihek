// Kirim rincian promo baru ke WhatsApp (Fonnte) dan email (Resend). Dijalankan GitHub Actions tiap 15 menit.
// Nomor, email, dan token hanya dibaca dari secret repo, tidak pernah ditulis di kode karena repo ini publik.
//
//   FONNTE_TOKEN, WA_TARGET     -> WhatsApp, langsung untuk promo penting
//   CALLMEBOT_KEY, WA_TARGET    -> WhatsApp gratis cadangan bila Fonnte tidak dipakai (hanya ke nomor sendiri)
//   TELEGRAM_BOT_TOKEN          -> Telegram; ID chat dikenali otomatis dari pesan /start ke bot (atau isi TELEGRAM_CHAT_ID)
//   NTFY_TOPIC                  -> notifikasi push aplikasi ntfy, tanpa akun
//   RESEND_API_KEY, EMAIL_TO    -> email ringkasan semua promo baru, paling sering 1 kali per jam
//   SITE (opsional)             -> alamat app, bawaan https://amrihek.vercel.app

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { getFeed } from '../lib/feed.js';

const SITE = process.env.SITE || 'https://amrihek.vercel.app';
const STATE_FILE = '.state/notify.json';
const EMAIL_EVERY = 60 * 60 * 1000;
const KEEP = 10 * 24 * 60 * 60 * 1000;
const WA_MAX = 12;
const TEST = process.env.NOTIFY_TEST === 'true';

const CODE = { ayce: 'AYC', pesawat: 'PSW', kereta: 'KA', bus: 'BUS', makanan: 'MKN', minuman: 'MNM', barang: 'BRG', pakaian: 'PKN', penginapan: 'INP', hiburan: 'HBR' };
const MY_ROUTES = [
  [/bali|denpasar|ngurah rai|\bdps\b/i, /merauke|\bmkq\b/i, 'Bali ⇄ Merauke'],
  [/merauke|\bmkq\b/i, /jayapura|sentani|\bdjj\b/i, 'Merauke ⇄ Jayapura'],
  [/bali|denpasar|ngurah rai|\bdps\b/i, /yogyakarta|jogja|yogya|\byia\b/i, 'Denpasar ⇄ Yogyakarta'],
];
const routeOf = (t) => MY_ROUTES.find(([a, b]) => a.test(t) && b.test(t))?.[2] || null;

const fmtTime = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' });

async function loadState() {
  try { return JSON.parse(await readFile(STATE_FILE, 'utf8')); } catch { return null; }
}
async function saveState(s) {
  await mkdir('.state', { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(s));
}

async function getJSON(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'amrihek-notify' } });
  if (!r.ok) throw new Error(url + ' HTTP ' + r.status);
  return r.json();
}

// Kabar otomatis: ambil dari Vercel supaya sama persis dengan yang tampil di app; kalau gagal, susun sendiri.
async function feedItems() {
  try { return (await getJSON(SITE + '/api/feed')).items; } catch (e) {
    console.log('feed Vercel gagal, susun lokal:', e.message);
    return (await getFeed()).items;
  }
}

// Promo kurasi di Papan.
async function boardItems() {
  try {
    const d = await getJSON(SITE + '/data/promos.json');
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    return d.promos.filter((p) => !p.validUntil || p.validUntil >= today).map((p) => ({
      id: 'papan:' + p.id, source: 'Papan', category: p.category, app: p.app, title: p.title,
      code: p.code, link: p.url, validUntil: p.validUntil, discount: p.discount,
      big: /([4-9]\d|100)\s*%|gratis|rp\s?\d{3}\.\d{3}|juta/i.test([p.title, p.discount].join(' ')),
      route: p.routes?.length ? p.routes.join(', ') : p.cities?.length ? p.cities.join(', ') : routeOf([p.title, p.detail].join(' ')),
    }));
  } catch (e) { console.log('papan gagal:', e.message); return []; }
}

function priority(it) {
  return (it.route ? 4 : 0) + (it.big ? 2 : 0) + (it.code ? 1 : 0);
}
const isImportant = (it) => priority(it) > 0;

function waLine(it) {
  const tags = [it.big && 'BESAR', it.route && 'Rute ' + it.route].filter(Boolean).join(' · ');
  return [
    `[${CODE[it.category] || '?'}] ${it.app ? '*' + it.app + '* · ' : ''}${tags}`.trim(),
    it.title,
    it.code ? 'Kode: *' + it.code + '*' : '',
    it.validUntil ? 's/d ' + it.validUntil : '',
    it.link,
  ].filter(Boolean).join('\n');
}

function waMessage(items, headline) {
  const shown = items.slice(0, WA_MAX);
  const more = items.length - shown.length;
  return [
    `*amrihek: ${headline}*`,
    fmtTime.format(new Date()) + ' WIB',
    '',
    shown.map(waLine).join('\n\n'),
    more > 0 ? `\n+${more} lainnya di ${SITE}/#kabar` : `\nBuka papan: ${SITE}`,
  ].join('\n');
}

const escH = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function emailHTML(items, headline) {
  const rows = items.map((it) => `<tr>
    <td style="padding:10px 8px;border-bottom:1px solid #E7DFD3;font:600 12px monospace;vertical-align:top">${CODE[it.category] || '?'}</td>
    <td style="padding:10px 8px;border-bottom:1px solid #E7DFD3">
      <div style="font:600 13px sans-serif;color:#585D6E">${escH(it.app || it.source || '')}${it.big ? ' · <b style="color:#1E2230;background:#FF8A73;padding:1px 6px;border-radius:4px">Besar</b>' : ''}${it.route ? ' · Rute ' + escH(it.route) : ''}</div>
      <div style="font:600 16px sans-serif;color:#1E2230;margin:2px 0">${escH(it.title)}</div>
      ${it.code ? `<div style="font:13px monospace">Kode: <b>${escH(it.code)}</b></div>` : ''}
      ${it.validUntil ? `<div style="font:13px sans-serif;color:#585D6E">Berlaku s/d ${escH(it.validUntil)}</div>` : ''}
      <a href="${escH(it.link)}" style="font:600 13px sans-serif;color:#1E2230">Buka sumber</a>
    </td></tr>`).join('');
  return `<div style="background:#FBF7F1;padding:16px"><div style="max-width:640px;margin:auto;background:#fff;border-radius:12px;padding:16px">
    <h1 style="font:700 22px sans-serif;color:#1E2230;margin:0 0 4px">${escH(headline)}</h1>
    <p style="font:13px sans-serif;color:#585D6E;margin:0 0 12px">${fmtTime.format(new Date())} WIB · <a href="${SITE}" style="color:#1E2230">buka amrihek</a></p>
    <table style="width:100%;border-collapse:collapse">${rows}</table>
    <p style="font:12px sans-serif;color:#585D6E">Selalu cek syarat di aplikasi sebelum bertransaksi. Promo dari kabar berita belum diverifikasi.</p>
  </div></div>`;
}

const DRY = process.env.DRY_RUN === '1';
async function sendWA(text) {
  if (DRY) return console.log('--- WA (uji kering)\n' + text);
  const { FONNTE_TOKEN: token, WA_TARGET: target, CALLMEBOT_KEY: cmb } = process.env;
  if (!token && cmb && target) return sendCallMeBot(target, cmb, text);
  if (!token || !target) return console.log('WA dilewati: secret FONNTE_TOKEN (atau CALLMEBOT_KEY) dan WA_TARGET belum diisi');
  const body = new URLSearchParams({ target, message: text, countryCode: '62' });
  const r = await fetch('https://api.fonnte.com/send', { method: 'POST', headers: { Authorization: token }, body });
  const j = await r.json().catch(() => ({}));
  console.log('WA:', r.status, j.status === true ? 'terkirim' : JSON.stringify(j.reason || j.detail || j));
  if (!r.ok || j.status === false) throw new Error('WA gagal');
}

// CallMeBot memakai GET, jadi pesan dipotong supaya alamatnya tidak terlalu panjang.
async function sendCallMeBot(target, key, text) {
  const phone = '+62' + target.replace(/\D/g, '').replace(/^(62|0)/, '');
  const msg = text.length > 1800 ? text.slice(0, 1780) + '\n...' : text;
  const r = await fetch(`https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(msg)}&apikey=${encodeURIComponent(key)}`);
  const body = (await r.text()).replace(/<[^>]+>/g, ' ').slice(0, 160);
  console.log('WA (CallMeBot):', r.status, /queued|sent/i.test(body) ? 'terkirim' : body.trim());
  if (r.status !== 200) throw new Error('WA gagal');
}

// ntfy: notifikasi push ke aplikasi ntfy di HP, tanpa akun. Nama topik acak disimpan sebagai secret NTFY_TOPIC.
// Dikirim lewat JSON supaya judul dan isi berbahasa Indonesia aman dari batas karakter header.
async function sendNtfy(items, headline) {
  const topic = process.env.NTFY_TOPIC;
  const shown = items.slice(0, WA_MAX);
  const lines = shown.map((it) => [`[${CODE[it.category] || '?'}] ${it.app ? it.app + ': ' : ''}${it.title}`,
    [it.code && 'Kode ' + it.code, it.validUntil && 's/d ' + it.validUntil, it.route && 'Rute ' + it.route].filter(Boolean).join(' · ')].filter(Boolean).join('\n'));
  const more = items.length - shown.length;
  let message = lines.join('\n\n') + (more > 0 ? `\n\n+${more} lainnya` : '');
  if (message.length > 3800) message = message.slice(0, 3780) + '\n...';
  const payload = {
    topic, title: 'amrihek: ' + headline, message: message || 'Pantauan aktif.',
    click: SITE, tags: ['bell'], priority: items.some((it) => it.route || it.big) ? 4 : 3,
    actions: [{ action: 'view', label: 'Buka papan', url: SITE }],
  };
  if (DRY) return console.log('--- ntfy (uji kering)\n' + JSON.stringify(payload).slice(0, 400));
  if (!topic) return console.log('ntfy dilewati: secret NTFY_TOPIC belum diisi');
  const r = await fetch(process.env.NTFY_SERVER || 'https://ntfy.sh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  console.log('ntfy:', r.status, r.ok ? 'terkirim' : (await r.text()).slice(0, 160));
  if (!r.ok) throw new Error('ntfy gagal');
}

// Telegram: format tebal WhatsApp (*teks*) diubah ke HTML Telegram; pratinjau tautan dimatikan supaya pesan ringkas.
const TG = 'https://api.telegram.org/bot';
let tgChat = process.env.TELEGRAM_CHAT_ID || null;
async function findTelegramChat(state) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || tgChat) return;
  if (state.tgChat) { tgChat = state.tgChat; return; }
  // Pemilik cukup mengirim /start ke bot; chat pribadi pertama yang menyapa bot dipakai sebagai penerima.
  const r = await fetch(`${TG}${token}/getUpdates`).catch((e) => ({ ok: false, status: 0, json: async () => ({ description: e.message }) }));
  const j = await r.json().catch(() => ({}));
  if (!j.ok) return console.log('Telegram: token ditolak atau tidak terbaca (HTTP ' + r.status + ') ' + (j.description || '').slice(0, 120));
  const chat = (j.result || []).map((u) => u.message?.chat).find((c) => c?.type === 'private');
  if (chat) { tgChat = String(chat.id); state.tgChat = tgChat; console.log('Telegram: chat penerima ditemukan'); }
  else console.log(`Telegram: token benar, tapi bot belum menerima pesan (${(j.result || []).length} update). Kirim /start ke bot dari Telegram Anda`);
}
async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (DRY) return console.log('--- Telegram (uji kering)\n' + text.slice(0, 300));
  if (!token) return console.log('Telegram dilewati: secret TELEGRAM_BOT_TOKEN belum diisi');
  if (!tgChat) return;
  let html = escH(text).replace(/\*([^*\n]+)\*/g, '<b>$1</b>');
  if (html.length > 4000) html = html.slice(0, 3980) + '\n...';
  const r = await fetch(`${TG}${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: tgChat, text: html, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
  });
  const j = await r.json().catch(() => ({}));
  console.log('Telegram:', r.status, j.ok ? 'terkirim' : (j.description || '').slice(0, 160));
  if (!j.ok) throw new Error('Telegram gagal');
}

// Kirim ke HP lewat semua saluran yang aktif; satu saluran gagal tidak menghentikan yang lain.
async function notifyPhone(items, headline) {
  const text = waMessage(items, headline);
  await sendWA(text).catch((e) => console.log(e.message));
  await sendTelegram(text).catch((e) => console.log(e.message));
  await sendNtfy(items, headline).catch((e) => console.log(e.message));
}

async function sendEmail(subject, html) {
  if (DRY) return console.log('--- Email (uji kering):', subject, html.length + ' karakter');
  const { RESEND_API_KEY: key, EMAIL_TO: to } = process.env;
  if (!key || !to) return console.log('Email dilewati: secret RESEND_API_KEY/EMAIL_TO belum diisi');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'amrihek <onboarding@resend.dev>', to: to.split(',').map((s) => s.trim()), subject, html }),
  });
  const j = await r.json().catch(() => ({}));
  console.log('Email:', r.status, j.id ? 'terkirim' : JSON.stringify(j));
  if (!r.ok) throw new Error('Email gagal');
}

async function main() {
  const now = Date.now();
  const [feed, board] = await Promise.all([feedItems(), boardItems()]);
  const all = [...board, ...feed.map((it) => ({ ...it, source: 'Kabar' }))];
  const prev = await loadState();
  const state = prev || { seen: {}, pending: [], lastEmail: 0, reminded: {} };
  const fresh = all.filter((it) => !(it.id in state.seen));
  for (const it of fresh) state.seen[it.id] = now;
  const byPrio = (a, b) => priority(b) - priority(a);
  await findTelegramChat(state);

  if (TEST || !prev) {
    // Uji kirim, atau jalan pertama: jangan banjiri dengan semua isi papan, cukup kirim 5 teratas sebagai tanda pantauan aktif.
    const top = all.filter(isImportant).sort(byPrio).slice(0, 5);
    const head = TEST ? 'uji kirim, pantauan aktif' : 'pantauan aktif';
    await notifyPhone(top, head);
    await sendEmail('amrihek: ' + head, emailHTML(top, 'amrihek: ' + head)).catch((e) => console.log(e.message));
    state.lastEmail = now;
  } else {
    const important = fresh.filter(isImportant).sort(byPrio);
    if (important.length) await notifyPhone(important, `${important.length} promo penting baru`);

    // Pengingat: promo papan yang besar atau di rute Anda, berakhir besok.
    const tomorrow = new Date(now + 7 * 3600e3 + 86400e3).toISOString().slice(0, 10);
    const ending = board.filter((p) => p.validUntil === tomorrow && isImportant(p) && !state.reminded[p.id]);
    if (ending.length) {
      await notifyPhone(ending, `${ending.length} promo berakhir besok`);
      for (const p of ending) state.reminded[p.id] = now;
    }

    state.pending.push(...fresh);
    if (state.pending.length && now - state.lastEmail >= EMAIL_EVERY) {
      const items = state.pending.sort(byPrio);
      try {
        await sendEmail(`amrihek: ${items.length} promo baru`, emailHTML(items, `${items.length} promo baru`));
        state.pending = [];
        state.lastEmail = now;
      } catch (e) { console.log(e.message); }
    }
  }

  for (const [id, t] of Object.entries(state.seen)) if (now - t > KEEP) delete state.seen[id];
  state.pending = state.pending.slice(-150);
  await saveState(state);
  console.log(`selesai: ${all.length} item, ${fresh.length} baru, antre email ${state.pending.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
