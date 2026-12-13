// Kabar promo otomatis: menarik Google Berita (RSS publik) per kategori, sama seperti panel berita di amritrading.
// Tidak butuh API key. Hasil disimpan di memori 10 menit supaya tidak membebani sumber.

const QUERIES = {
  pesawat: [
    'promo tiket pesawat', 'kode promo tiket pesawat', 'diskon tiket pesawat Nataru',
    'tiket pesawat Merauke', 'tiket pesawat Bali Merauke OR Denpasar Merauke', 'tiket pesawat Jayapura Merauke',
    'tiket pesawat Denpasar Yogyakarta OR Bali Jogja', 'promo Garuda OR Citilink OR Lion Air OR Batik Air',
    // Tiket luar negeri dari Bali yang sedang murah atau ada event.
    'promo tiket pesawat internasional dari Bali OR Denpasar', 'promo AirAsia OR Scoot OR Jetstar OR VietJet Bali',
    'tiket murah Bali ke Singapura OR Kuala Lumpur OR Bangkok', 'tiket murah Denpasar ke Tokyo OR Seoul OR Australia',
    'promo tiket pesawat luar negeri', 'AirAsia free seat OR big sale',
    'promo tiket pesawat Traveloka OR tiket.com OR Trip.com', 'Trip.com BOOMBASTRIP OR promo Trip.com',
  ],
  kereta: ['promo tiket kereta', 'promo tiket KAI OR Whoosh', 'diskon tiket kereta Nataru', 'kereta Banyuwangi Yogyakarta promo',
    'tiket go show kereta', 'tarif khusus go show KAI Daop'],
  bus: ['promo tiket bus', 'promo bus redBus OR DAMRI OR Traveloka', 'bus Bali Yogyakarta promo OR diskon', 'diskon tiket bus Nataru'],
  // Buffet dan all you can eat punya tab sendiri (AYCE), fokus Malang dan Bali.
  ayce: [
    'promo buffet OR all you can eat', 'promo buffet Malang', 'buffet hotel Malang OR Batu', 'promo buffet Bali OR Denpasar',
    'all you can eat Bali OR Kuta OR Seminyak', 'promo AYCE Malang OR Bali', 'buffet Natal murah OR buffet tahun baru murah',
    'buffet hotel Jogja OR Purwokerto', 'promo buffet Surabaya OR Bandung', 'promo Hanamasa OR Gokana OR Shaburi',
    // Pemilik hanya mau buffet murah (kelas sarapan hotel), jadi pencarian diarahkan ke kata "murah".
    'buffet murah Malang OR Batu OR Jogja', 'buffet murah Bali OR Purwokerto',
    // Sarapan hotel yang dibuka untuk umum (bukan tamu) juga masuk AYCE.
    'sarapan buffet hotel Malang OR Batu', 'breakfast buffet hotel Malang OR Batu', 'sarapan hotel Jogja untuk umum OR breakfast buffet Jogja',
    'join breakfast hotel OR sarapan sepuasnya hotel',
    'sarapan hotel Bali untuk umum OR breakfast walk in Sanur OR breakfast buffet Bali',
  ],
  makanan: [
    'promo GoFood OR GrabFood OR ShopeeFood', 'promo makanan hari ini', 'kode promo GoFood', 'kode promo GrabFood',
    'promo kuliner diskon 50 persen',
    // Fokus Jawa dan Bali sesuai permintaan pemilik.
    'promo makan Bali OR Denpasar OR Kuta OR Ubud', 'promo kuliner Jakarta OR Bandung OR Bogor OR Bekasi',
    'promo kuliner Semarang OR Solo OR Yogyakarta', 'promo kuliner Surabaya OR Malang OR Sidoarjo',
  ],
  minuman: ['promo kopi hari ini', 'promo Kopi Kenangan OR Fore OR Janji Jiwa OR Tomoro', 'promo Mixue OR Chatime OR Starbucks OR Point Coffee', 'promo minuman boba',
    'promo kopi Bali OR Denpasar', 'promo minuman Jakarta OR Bandung OR Surabaya', 'promo kopi Jogja OR Semarang OR Solo OR Malang'],
  barang: ['promo Shopee OR Tokopedia OR Lazada OR Blibli', 'kode voucher Shopee OR Tokopedia', 'promo elektronik diskon', 'promo Indomaret OR Alfamart'],
  penginapan: [
    'promo hotel', 'promo hotel Purwokerto', 'promo hotel Malang', 'promo hotel Yogyakarta OR Jogja',
    'hotel Cilacap OR Kroya promo', 'promo hotel Traveloka OR tiket.com OR Agoda', 'diskon menginap akhir tahun',
  ],
  hiburan: [
    'promo tiket wisata', 'promo Jatim Park OR Museum Angkut OR Selecta', 'promo wisata Jogja OR Yogyakarta',
    'promo wisata Purwokerto OR Baturraden OR Banyumas', 'wisata Cilacap promo OR diskon', 'promo bioskop XXI OR CGV OR Cinepolis', 'promo karaoke OR taman bermain',
  ],
  // Pemilik hanya memantau pakaian pria, jadi pencarian menyebut pria atau merek yang menjual koleksi pria.
  pakaian: ['promo baju pria', 'diskon kemeja pria OR celana pria OR kaos pria', 'promo sepatu pria', 'promo fashion pria',
    'promo Nike OR Adidas OR PUMA OR Uniqlo OR Zalora', 'promo Erigo OR The Executive OR Levi\'s OR Eiger', 'end of season sale pria OR men'],
};

// Feed RSS langsung (selain Google Berita). katalogpromosi.com adalah situs khusus promo; tag-nya sudah per kategori,
// jadi kata kunci kategori tidak diwajibkan. MomsMoney tidak punya RSS sendiri, jadi lewat Google Berita site:.
const KP = (tagSlug) => ({ url: `https://katalogpromosi.com/tag/${tagSlug}/feed/`, name: 'katalogpromosi.com', trusted: true });
const DIRECT = {
  makanan: [KP('online-delivery'), KP('pizza'), KP('burger'), KP('paket-hemat')],
  minuman: [KP('kopi-teh'), KP('kopi'), KP('milktea')],
  barang: [KP('katalog-belanja'), KP('gadget-accessories'), KP('online-shop')],
  // Tag fashion-wanita sengaja tidak ditarik: pemilik hanya mau pakaian pria.
  pakaian: [KP('fashion-pria'), KP('sepatu'), KP('sport-apparel')],
};
for (const c of ['makanan', 'minuman', 'barang', 'pakaian']) QUERIES[c].push('site:momsmoney.kontan.co.id promo ' + (c === 'pakaian' ? 'fashion' : c));

// Rute yang dipantau pemilik: kabar yang menyebut kedua ujung rute diberi label rute.
const ROUTES = [
  { label: 'Bali ⇄ Merauke', a: /bali|denpasar|ngurah rai/i, b: /merauke/i },
  { label: 'Merauke ⇄ Jayapura', a: /merauke/i, b: /jayapura|sentani/i },
  { label: 'Denpasar ⇄ Yogyakarta', a: /bali|denpasar|ngurah rai/i, b: /yogyakarta|jogja|yogya|\byia\b/i },
];
const ROUTE_ANY = /merauke|jayapura/i;
// Penerbangan internasional yang berangkat atau tiba di Bali.
const BALI = /bali|denpasar|ngurah rai|\bdps\b/i;
const INTL = /singapura|singapore|kuala lumpur|malaysia|penang|bangkok|thailand|phuket|vietnam|ho chi minh|hanoi|manila|tokyo|osaka|jepang|japan|seoul|korea|hong kong|taipei|taiwan|shanghai|guangzhou|china|tiongkok|australia|sydney|melbourne|perth|darwin|brisbane|dili|timor leste|luar negeri|internasional|abroad/i;
// Kota penginapan yang dipantau pemilik.
const CITIES = [
  [/purwokerto|banyumas|baturraden/i, 'Purwokerto'],
  [/malang|\bbatu\b/i, 'Malang'],
  [/yogyakarta|jogja|yogya|sleman|bantul/i, 'Yogyakarta'],
  [/kroya|cilacap/i, 'Kroya/Cilacap'],
  [/\bbali\b|denpasar|kuta|ubud|seminyak|canggu|sanur|nusa dua/i, 'Bali'],
  [/ambarawa|salatiga|bandungan/i, 'Ambarawa/Salatiga'],
];

// Promo besar: diskon >= 40%, potongan/cashback >= Rp100 ribu, gratis, atau harga Rp0 sampai Rp1.000.
function isBig(title) {
  const t = title.toLowerCase();
  for (const m of t.matchAll(/(\d{2,3})\s*(%|persen)/g)) if (+m[1] >= 40 && +m[1] <= 100) return true;
  for (const m of t.matchAll(/rp\s?([\d.,]+)\s*(ribu|rb|k|juta|jt)?/g)) {
    const n = parseFloat(m[1].replace(/\./g, '').replace(',', '.'));
    const v = /juta|jt/.test(m[2] || '') ? n * 1e6 : /ribu|rb|k/.test(m[2] || '') ? n * 1e3 : n;
    if (/(diskon|potongan|cashback|hemat)[^,.]{0,20}rp/.test(t) && v >= 100000) return true;
    if (/mulai rp|cuma rp|hanya rp|rp\s?0\b/.test(t) && v <= 1000) return true;
  }
  return /\bgratis\b|\bfree\b|buy 1 get 1|beli 1 gratis 1/.test(t);
}

// Judul harus memuat salah satu kata ini supaya yang tampil memang kabar promo, bukan berita umum.
// Judul keluhan atau kasus bukan promo yang bisa dipakai.
const NOT_PROMO = /gagal|keluhan|penipuan|hoaks|modus|tanggung jawab|ditipu|\bdiet\b|pola makan|\bresep\b|berita terkini|password|resmi tutup|\btutup!/i;
// Kabar kuliner hotel jarang memakai kata "promo"; harga paket dan menu musiman tetap berguna bagi pemilik.
const FOOD_DEAL_CATS = new Set(['makanan', 'minuman', 'ayce']);
// Judul buffet yang tertangkap pencarian Makanan atau Minuman dipindah ke tab AYCE.
// Sarapan hanya dihitung AYCE bila hotel membukanya untuk umum, agar daftar "tempat sarapan" biasa tetap di Makanan.
const AYCE = /buffet|all you can eat|all-you-can-eat|\bayce\b|prasmanan|makan sepuasnya|sepuasnya|kintan|shaburi|hanamasa|brunch|join breakfast|(?:sarapan|breakfast)[^.]{0,40}(?:untuk umum|non[- ]?tamu|tanpa menginap|walk[- ]?in)|splash (?:&|and|dan) breakfast/i;
const FOOD_DEAL = /\b(harga|mulai rp|paket|spesial|special|dining|brunch|gala dinner|christmas|natal|tahun baru|nye)\b/i;
const PROMO_WORDS = /\b(promo|diskon|cashback|kode|voucher|potongan|gratis|murah|harga spesial|flash sale|tiket rp|go show|tarif khusus)/i;

// Judul juga harus menyebut sesuatu yang khas kategorinya, supaya promo minimarket tidak masuk ke Makanan, dst.
const CAT_WORDS = {
  ayce: AYCE,
  pesawat: /pesawat|penerbangan|maskapai|garuda|citilink|lion air|batik air|super air jet|pelita air|wings air|airasia|bandara/i,
  kereta: /kereta|\bka\b|\bkai\b|whoosh|\bkrl\b|commuter|\blrt\b|\bmrt\b/i,
  bus: /\bbus\b|shuttle|damri|redbus|\bakap\b|\bakdp\b|cititrans|sinar jaya|rosalia|travel antarkota/i,
  makanan: /food|makan|kuliner|dining|dinner|brunch|buffet|all you can eat|\bayce\b|resto|restoran|ayam|burger|pizza|\bkfc\b|mcd|mcdonald|hokben|bakmi|richeese|solaria|subway|martabak|bakso|gacoan/i,
  minuman: /kopi|coffee|boba|\bteh\b|\btea\b|minuman|mixue|chatime|starbucks|\bfore\b|kenangan|janji jiwa|point coffee|tomoro|es krim|jus/i,
  barang: /shopee|tokopedia|lazada|blibli|tiktok shop|elektronik|gadget|smartphone|laptop|\bhp\b|indomaret|alfamart|alfamidi|superindo|skincare|kosmetik|perabot|harbolnas|belanja/i,
  penginapan: /hotel|penginapan|menginap|villa|resort|staycation|guest ?house|homestay|kamar|reddoorz|\boyo\b|agoda|booking\.com|glamping/i,
  hiburan: /wisata|tiket masuk|taman|jatim park|museum|selecta|bioskop|xxi|cgv|cinepolis|karaoke|inul|happy puppy|waterpark|kolam renang|baturraden|dufan|ancol|kebun binatang|zoo|wahana|konser|edupark|heha|obelix|prambanan|borobudur/i,
  pakaian: /baju|pakaian|fashion|busana|sepatu|sneakers|uniqlo|h&m|zara|zalora|erigo|hijab|celana|kemeja|matahari|outfit|kaos|jaket|nike|adidas|puma|asics|end of season|department store|\bmetro\b|sogo|blibli sport/i,
};
const PER_CAT = 40;
// Buffet di atas Rp200 ribu per orang dibuang: pemilik hanya mau buffet murah kelas sarapan hotel.
// Judul tanpa harga tetap lolos karena harganya baru bisa dicek di artikelnya.
const AYCE_MAX = 200000;
function ayceTooPricey(title) {
  const vals = [...title.toLowerCase().matchAll(/rp\s?([\d.,]+)\s*(ribu|rb|k|juta|jt)?/g)].map((m) => {
    const n = parseFloat(m[1].replace(/\./g, '').replace(',', '.'));
    return /juta|jt/.test(m[2] || '') ? n * 1e6 : /ribu|rb|k/.test(m[2] || '') ? n * 1e3 : n;
  }).filter((v) => v >= 10000);
  return vals.length > 0 && Math.min(...vals) > AYCE_MAX;
}
// Pengecualian per kategori: promo minimarket bukan "Makanan", Batik Air bukan "Pakaian", dst.
const EXCLUDE = {
  // Kuliner di luar Jawa dan Bali disaring; promo nasional (GoFood, KFC, dan lain-lain) tetap lolos karena tidak menyebut kota.
  makanan: /indomaret|alfamart|alfamidi|superindo|hypermart|lottemart|transmart|gadget|elektronik|medan|sumut|sumatera|sumatra|aceh|(?<!nasi )padang|pekanbaru|riau|batam|jambi|palembang|bengkulu|lampung|bangka|belitung|pontianak|kalimantan|samarinda|balikpapan|banjarmasin|palangka|makassar|sulawesi|manado|palu|kendari|gorontalo|ambon|maluku|ternate|papua|jayapura|sorong|merauke|kupang|\bntt\b|lombok|mataram|\bntb\b/i,
  ayce: /food|makan|kuliner|dining|dinner|brunch|buffet|all you can eat|\bayce\b|resto|restoran|ayam|burger|pizza|\bkfc\b|mcd|mcdonald|hokben|bakmi|richeese|solaria|subway|martabak|bakso|gacoan/i,
  minuman: /indomaret|alfamart|alfamidi|superindo|transmart|medan|sumut|sumatera|sumatra|aceh|(?<!nasi )padang|pekanbaru|riau|batam|jambi|palembang|bengkulu|lampung|bangka|belitung|pontianak|kalimantan|samarinda|balikpapan|banjarmasin|palangka|makassar|sulawesi|manado|palu|kendari|gorontalo|ambon|maluku|ternate|papua|jayapura|sorong|merauke|kupang|\bntt\b|lombok|mataram|\bntb\b/i,
  // Pakaian khusus pria: promo yang menyebut wanita, busana muslimah, kosmetik, atau merek yang hanya menjual koleksi wanita dibuang.
  pakaian: /batik air|tiket masuk|ancol|dufan|hotel|spa\b|wanita|perempuan|ladies|\bwomen|\bwoman|\bher\b|ibu\b|hijab|muslimah|gamis|\bdress|\brok\b|lingerie|\bbra\b|beauty|kosmetik|skincare|make ?up|\bminimal\b|buccheri|charles (?:&|and) keith|stradivarius|cotton ink|this is april|berrybenka|hijup|zoya|elzatta|rabbani|wardah/i,
  barang: /tiket pesawat|tiket kereta/i,
  // Pemilik hanya memakai kereta di Jawa, jadi kabar KAI wilayah Sumatra disaring.
  kereta: /sumut|sumatera|sumatra|divre|medan|aceh|(?<!nasi )padang|palembang|lampung|sribilah|kualanamu|tanjungkarang|kertapati|minangkabau/i,
};

const APPS = ['Traveloka', 'tiket.com', 'Trip.com', 'Garuda', 'Citilink', 'Lion Air', 'Batik Air', 'Super Air Jet', 'Pelita Air', 'Wings Air',
  'Access by KAI', 'KAI', 'Whoosh', 'KAI Commuter', 'redBus', 'DAMRI', 'Cititrans', 'Sinar Jaya', 'Rosalia Indah', 'Easybook',
  'GoFood', 'GrabFood', 'ShopeeFood', 'GoPay', 'OVO', 'DANA', 'ShopeePay', "McDonald's", 'KFC', 'HokBen', 'Pizza Hut',
  'Kopi Kenangan', 'Mixue', 'Chatime', 'Richeese', 'Subway', 'Bakmi GM', 'Solaria', 'Fore', 'Janji Jiwa', 'Starbucks', 'Tomoro',
  'Point Coffee', 'Shopee', 'Tokopedia', 'Lazada', 'Blibli', 'TikTok Shop', 'Indomaret', 'Alfamart', 'Zalora', 'Uniqlo', 'Erigo', 'Matahari'];

const TTL = 10 * 60 * 1000;
const WINDOW = 7 * 24 * 60 * 60 * 1000;
let cache = null;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return ENT[e.toLowerCase()] ?? m;
    }).trim();
}
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : ''; };

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function findApp(title) {
  const low = title.toLowerCase();
  return APPS.find((a) => new RegExp(`(^|[^a-z])${a.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`).test(low)) || null;
}
function findCode(title) {
  const m = title.match(/kode(?:\s+(?:promo|voucher|kupon))?\s*[:"“']?\s*([A-Z0-9][A-Z0-9.]{3,19})\b/i);
  if (!m) return null;
  const code = m[1];
  return /[A-Z]/.test(code) && code === code.toUpperCase() ? code : null;
}

async function fetchQuery(q) {
  try { return await fetchOnce(q); } catch { await new Promise((r) => setTimeout(r, 600)); return fetchOnce(q); }
}

async function fetchOnce(q) {
  const url = typeof q === 'string' ? `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:7d')}&hl=id&gl=ID&ceid=ID:id` : q.url;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (amrihek feed reader)' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  } finally {
    clearTimeout(t);
  }
}

// Batasi permintaan paralel supaya Google Berita tidak menolak.
async function pool(list, size, fn) {
  const out = new Array(list.length);
  let i = 0;
  const run = async () => {
    while (i < list.length) {
      const k = i++;
      try { out[k] = { status: 'fulfilled', value: await fn(list[k]) }; } catch (e) { out[k] = { status: 'rejected', reason: e }; }
    }
  };
  await Promise.all(Array.from({ length: size }, run));
  return out;
}

async function build() {
  const now = Date.now();
  const seen = new Set();
  const items = [];
  const failCount = {};
  const jobs = [
    ...Object.entries(QUERIES).flatMap(([cat, qs]) => qs.map((q) => ({ cat, q }))),
    ...Object.entries(DIRECT).flatMap(([cat, fs]) => fs.map((q) => ({ cat, q }))),
  ];
  const total = {};
  for (const j of jobs) total[j.cat] = (total[j.cat] || 0) + 1;
  const results = await pool(jobs, 6, (j) => fetchQuery(j.q));
  results.forEach((r, i) => {
    const { cat, q } = jobs[i];
    const direct = typeof q !== 'string';
    if (r.status !== 'fulfilled') { failCount[cat] = (failCount[cat] || 0) + 1; return; }
    for (const raw of r.value) {
      const source = direct ? q.name : tag(raw, 'source');
      let title = tag(raw, 'title');
      if (source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
      const published = Date.parse(tag(raw, 'pubDate'));
      if (!title || !(PROMO_WORDS.test(title) || (FOOD_DEAL_CATS.has(cat) && FOOD_DEAL.test(title)) || (direct && /katalog|harga spesial|hemat|sale/i.test(title))) || NOT_PROMO.test(title) || (!q.trusted && !CAT_WORDS[cat].test(title)) || EXCLUDE[cat]?.test(title) || !(published > now - WINDOW)) continue;
      const key = norm(title);
      if (seen.has(key)) continue;
      seen.add(key);
      const category = (cat === 'makanan' || cat === 'minuman') && AYCE.test(title) ? 'ayce' : cat;
      if (category === 'ayce' && ayceTooPricey(title)) continue;
      items.push({
        id: hash(key),
        category,
        title,
        source: source || null,
        link: tag(raw, 'link'),
        publishedAt: new Date(published).toISOString(),
        app: findApp(title),
        code: findCode(title),
        big: isBig(title),
        route: ['penginapan', 'hiburan', 'makanan', 'minuman', 'ayce'].includes(cat) ? (CITIES.find(([re]) => re.test(title))?.[1] || null) : ROUTES.find((r) => r.a.test(title) && r.b.test(title))?.label || (cat === 'pesawat' && BALI.test(title) && INTL.test(title) ? 'Bali ⇄ Luar negeri' : null) || (ROUTE_ANY.test(title) ? 'Papua' : null),
      });
    }
  });
  items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  // Kategori dianggap gagal hanya bila semua pencariannya gagal; satu pencarian gagal masih tertutup yang lain.
  const failed = Object.keys(failCount).filter((c) => failCount[c] === total[c]);
  // Kabar yang menyebut kota pemilik (Jawa dan Bali) didahulukan saat jatah per kategori dipotong.
  const count = {};
  const kept = [...items].sort((a, b) => !!b.route - !!a.route)
    .filter((i) => (count[i.category] = (count[i.category] || 0) + 1) <= PER_CAT)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return { fetchedAt: new Date(now).toISOString(), source: 'Google Berita + katalogpromosi.com', items: kept, failed };
}

export async function getFeed() {
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  const data = await build();
  // Kalau semua kategori gagal, pakai hasil lama daripada menampilkan kosong.
  if (!data.items.length && data.failed.length && cache) return { ...cache.data, stale: true };
  cache = { at: Date.now(), data };
  return data;
}
