// Isi papan promo otomatis dari kabar promo (Google Berita + katalogpromosi). Dijalankan GitHub Actions tiap 3 jam.
// Hanya kabar yang jelas berguna yang naik ke papan: aplikasinya dikenali, lalu punya kode, termasuk promo besar,
// atau menyebut rute dan kota pemilik. Entri otomatis ditandai auto + verified:false supaya app memberi label
// "Otomatis dari berita", dan dibuang lagi saat lewat masa berlakunya atau 10 hari tanpa tanggal akhir.

import { readFile, writeFile } from 'node:fs/promises';
import { getFeed } from '../lib/feed.js';

const FILE = 'data/promos.json';
const MAX_AUTO = 45;          // batas total entri otomatis di papan
const MAX_NEW_PER_CAT = 4;    // batas entri baru per kategori tiap jalan, supaya papan tidak banjir
const NO_DATE_DAYS = 10;      // entri tanpa tanggal akhir dibuang setelah sekian hari
const DRY = process.env.DRY_RUN === '1';

const MONTHS = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, jun: 6, juni: 6, jul: 7, juli: 7,
  agu: 8, agt: 8, agustus: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, nov: 11, november: 11, des: 12, desember: 12 };
const MONTH_RE = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');

const todayWIB = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(2, '0');
const words = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 2));

// Tanggal akhir dari judul: "hingga 31 Desember", "sampai 15 Des 2026", "s/d 31 Des", "1-31 Desember".
function endDate(title, publishedAt) {
  const re = new RegExp(`(?:hingga|sampai|s\\.?\\/?d\\.?|berakhir|until|-|–)\\s*(\\d{1,2})\\s+(${MONTH_RE})\\b\\.?\\s*(\\d{4})?`, 'i');
  // Tanpa kata "hingga", satu tanggal di judul ("Promo Starbucks 7 Desember 2026") dianggap promo hari itu.
  const m = title.match(re) || title.match(new RegExp(`\\b(\\d{1,2})\\s+(${MONTH_RE})\\b\\.?\\s*(\\d{4})?`, 'i'));
  if (!m) return null;
  const pub = new Date(publishedAt);
  let year = m[3] ? +m[3] : pub.getUTCFullYear();
  const month = MONTHS[m[2].toLowerCase()];
  const day = +m[1];
  if (!month || day < 1 || day > 31) return null;
  let iso = `${year}-${pad(month)}-${pad(day)}`;
  if (!m[3] && iso < publishedAt.slice(0, 10)) iso = `${year + 1}-${pad(month)}-${pad(day)}`;
  return iso;
}

// Besaran potongan dari judul, ditulis apa adanya seperti di judul berita.
function discountOf(title) {
  const VAL = '(\\d{1,3}\\s?(?:%|persen)|rp\\s?\\d[\\d.,]*\\s?(?:ribu|rb|juta|jt|k)?)';
  const m = title.match(new RegExp(`(?:diskon|cashback|potongan|hemat|voucher)(?:\\s+[a-z]+){0,2}?\\s+(?:hingga\\s+|sampai\\s+|s\\.?d\\.?\\s+|up to\\s+)?${VAL}`, 'i'))
    || title.match(/(\d{1,3}\s?(?:%|persen))/i);
  if (!m && /buy 1 get 1|b1g1|beli 1 gratis 1/i.test(title)) return 'Beli 1 gratis 1';
  const price = !m && title.match(/(?:cuma|hanya|mulai|seharga)\s+(rp\s?\d[\d.,]*\s?(?:ribu|rb|juta|jt)?)/i);
  if (price) return 'Cuma ' + price[1].replace(/^rp\s?/i, 'Rp').replace(/[.,]+$/, '');
  if (!m) return /gratis|free/i.test(title) ? 'Gratis (cek syarat)' : null;
  const v = m[1].replace(/^rp\s?/i, 'Rp').replace(/\s?persen/i, '%').replace(/\s+%/, '%').replace(/[.,]+$/, '').trim();
  const lead = /cashback/i.test(m[0]) ? 'Cashback ' : /hingga|sampai|s\.?d|up to/i.test(m[0]) ? 'Hingga ' : 'Diskon ';
  return v.endsWith('%') || v.startsWith('Rp') ? lead + v : v;
}

// Artikel rangkuman ("Promo 12.12: Burger King, KFC, McD, ...") dan judul pertanyaan bukan satu promo yang jelas.
const roundup = (t) => /\?\s*$/.test(t) || (t.match(/,/g) || []).length >= 3 || /\bvs\b|daftar promo|deretan promo|vietnam|\bpho\b/i.test(t);

function isDuplicate(it, promos) {
  // Satu aplikasi di kategori yang sama cukup satu entri otomatis; berita lain tentang promo yang sama dilewati.
  if (promos.some((p) => p.auto && p.app === it.app && p.category === it.category)) return true;
  const w = words(it.title);
  return promos.some((p) => {
    if (p.url && p.url === it.link) return true;
    if (p.id === 'auto-' + it.id) return true;
    const pw = words(p.title);
    let same = 0;
    for (const x of w) if (pw.has(x)) same++;
    return same / Math.max(1, Math.min(w.size, pw.size)) >= 0.7;
  });
}

async function main() {
  const data = JSON.parse(await readFile(FILE, 'utf8'));
  const today = todayWIB();
  const before = JSON.stringify(data.promos);

  // 1. Bersihkan entri otomatis yang sudah lewat atau terlalu lama tanpa tanggal akhir.
  const ageDays = (iso) => (Date.parse(today) - Date.parse(iso)) / 86400000;
  data.promos = data.promos.filter((p) => !p.auto || (p.validUntil ? p.validUntil >= today : ageDays(p.addedAt) <= NO_DATE_DAYS));
  const removed = JSON.parse(before).length - data.promos.length;

  // 2. Ambil kabar terbaru dan pilih yang layak naik ke papan.
  const feed = await getFeed();
  const perCat = {};
  const added = [];
  const candidates = feed.items
    .filter((it) => it.app && (it.code || it.big || it.route) && !roundup(it.title) && /^[\x20-\x7E]*$/.test(it.source || ''))
    .sort((a, b) => (!!b.route - !!a.route) || (!!b.code - !!a.code) || b.publishedAt.localeCompare(a.publishedAt));
  for (const it of candidates) {
    if ((perCat[it.category] || 0) >= MAX_NEW_PER_CAT) continue;
    if (isDuplicate(it, [...data.promos, ...added])) continue;
    const validUntil = endDate(it.title, it.publishedAt);
    if (validUntil && validUntil < today) continue;
    const pub = new Date(it.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });
    const city = it.route && !it.route.includes('⇄') && it.route !== 'Papua' ? it.route : null;
    added.push({
      id: 'auto-' + it.id,
      category: it.category,
      app: it.app,
      title: it.title,
      detail: `Sumber: ${it.source || 'berita promo'}, ${pub}.${city ? ' Kota: ' + city + '.' : ''}${it.route && !city ? ' Rute: ' + it.route + '.' : ''} Buka sumber untuk syarat dan periode lengkap.`,
      code: it.code || null,
      discount: discountOf(it.title),
      minSpend: null,
      validUntil,
      url: it.link,
      verified: false,
      auto: true,
      addedAt: today,
      ...(city ? { cities: [city.split('/')[0].toLowerCase()] } : {}),
    });
    perCat[it.category] = (perCat[it.category] || 0) + 1;
  }
  data.promos.push(...added);

  // 3. Jaga jumlah entri otomatis: yang paling lama dibuang lebih dulu.
  const autos = data.promos.filter((p) => p.auto).sort((a, b) => a.addedAt.localeCompare(b.addedAt));
  const drop = new Set(autos.slice(0, Math.max(0, autos.length - MAX_AUTO)).map((p) => p.id));
  data.promos = data.promos.filter((p) => !drop.has(p.id));

  const changed = JSON.stringify(data.promos) !== before;
  console.log(`kabar ${feed.items.length}, kandidat ${candidates.length}, ditambah ${added.length}, dibuang ${removed + drop.size}, total otomatis ${data.promos.filter((p) => p.auto).length}`);
  for (const p of added) console.log(`+ [${p.category}] ${p.app}: ${p.title} | ${p.discount || '-'} | ${p.code || '-'} | ${p.validUntil || 'tanpa tanggal'}`);
  if (!changed) return console.log('papan tidak berubah');
  data.updated = today;
  data.autoAt = new Date().toISOString();
  if (DRY) return console.log('(uji kering, file tidak ditulis)');
  await writeFile(FILE, JSON.stringify(data, null, 2) + '\n');
  console.log('papan diperbarui');
}

main().catch((e) => { console.error(e); process.exit(1); });
