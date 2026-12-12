# amrihek · Papan Promo

PWA untuk memantau promo tiket pesawat, kereta, bus, dan makanan dari berbagai aplikasi.

Alamat utama: https://amrihek.vercel.app (salinan statis tanpa server: https://aldiamriy.github.io/amrihek/, tab Kabar-nya mengambil dari alamat Vercel).

## Menjalankan di komputer

```powershell
node dev.js
```

Buka http://localhost:5173. Server kecil ini menyajikan berkas statis dan `/api/feed`, sama seperti di Vercel, tanpa install paket. Service worker dan notifikasi hanya jalan di `localhost` atau situs HTTPS.

## Memasang di HP

Unggah folder ini ke hosting statis HTTPS (Netlify, Vercel, GitHub Pages, Cloudflare Pages), buka alamatnya di Chrome Android, lalu pilih **Pasang aplikasi** di aplikasi atau menu browser. Di iPhone: Safari, Bagikan, **Tambahkan ke Layar Utama** (notifikasi butuh iOS 16.4 ke atas dan aplikasi harus dipasang dulu).

## Kabar promo otomatis (tab Kabar)

Polanya sama dengan amritrading: fungsi Vercel `api/feed.js` (logika di `lib/feed.js`) menarik Google Berita lewat RSS publik
untuk tiap kategori, 7 hari terakhir, lalu menyaring judul yang memang menyebut promo dan kategori itu. Tanpa API key dan tanpa jadwal:
data ditarik saat ada yang membuka, disimpan 10 menit di server, dan aplikasi memuat ulang sendiri tiap 10 menit selama terbuka.

- Judul yang baru pertama kali terlihat diberi tanda **Baru** selama 24 jam; jumlahnya tampil di tab Kabar.
- Saat aplikasi terbuka di latar belakang dan muncul judul baru, browser mengirim notifikasi (izin notifikasi harus menyala).
- Aplikasi terpasang di Chrome juga memeriksa `/api/feed` lewat Periodic Background Sync.
- Ini judul berita, belum dicek satu per satu. Kode promo hanya ditampilkan bila tertulis di judul.
- Kata kunci pencarian dan saringan ada di `lib/feed.js` (`QUERIES`, `CAT_WORDS`, `EXCLUDE`).

## Memperbarui promo papan (dikurasi)

Semua promo ada di `data/promos.json`. Setiap promo:

| Kolom | Isi |
|---|---|
| `id` | Unik dan tetap. Id baru = ditandai "Baru" dan memicu notifikasi bagi yang mengikuti aplikasinya. |
| `category` | `pesawat`, `kereta`, `bus`, atau `makanan` |
| `app`, `title`, `detail` | Nama aplikasi, judul, syarat singkat |
| `code`, `discount`, `minSpend` | `null` bila tidak ada |
| `validUntil` | `YYYY-MM-DD`, atau `null` bila tidak dicantumkan |
| `url` | Halaman sumber yang benar-benar dicek |
| `verified` | `true` hanya bila dicek dari sumber resmi atau media yang terbit baru-baru ini |
| `addedAt` | Tanggal promo masuk papan |

Ubah juga `updated` di bagian atas. Rute pesawat yang dipantau ada di `routes` (nama rute dan tiap kaki: kode bandara, kota, maskapai, langsung atau transit, catatan, sumber); papan rute muncul saat filter Pesawat dipilih.

Setelah mengubah berkas, `git commit` lalu `git push`: Vercel dan GitHub Pages memperbarui situs dalam 1 sampai 2 menit. Aplikasi mengambil berkas ini lewat jaringan lebih dulu, jadi perubahan langsung terlihat saat online.

Promo yang Anda catat sendiri lewat tombol **Catat promo baru** disimpan di perangkat (localStorage), tidak ikut ke berkas ini.

## Cara kerja pemantauan

- **Penanda Baru**: promo yang id-nya belum pernah Anda lihat, dari aplikasi yang Anda ikuti.
- **Promo tersimpan**: tekan "Pantau promo ini" di detail. Tab Pantau menghitung yang tinggal 3 hari atau kurang.
- **Notifikasi saat dibuka**: pengingat promo pantauan yang hampir habis, sekali sehari per promo.
- **Notifikasi latar belakang**: memakai Periodic Background Sync (Chrome, aplikasi terpasang). Browser yang memutuskan jadwalnya, sekitar 12 jam sekali, jadi bukan seketika. Browser lain hanya memberi tahu saat aplikasi dibuka.

## Catatan

- Ikon `icons/` adalah placeholder (huruf "a"). Ganti bila logo resmi tersedia.
- Arah desain dan alasan setiap keputusan: `DESIGN.md`.
