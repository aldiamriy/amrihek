# amrihek · Papan Promo

PWA untuk memantau promo tiket kereta, bus, dan makanan dari berbagai aplikasi.

## Menjalankan di komputer

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

Buka http://127.0.0.1:5173. Service worker dan notifikasi hanya jalan di `localhost` atau situs HTTPS.

## Memasang di HP

Unggah folder ini ke hosting statis HTTPS (Netlify, Vercel, GitHub Pages, Cloudflare Pages), buka alamatnya di Chrome Android, lalu pilih **Pasang aplikasi** di aplikasi atau menu browser. Di iPhone: Safari, Bagikan, **Tambahkan ke Layar Utama** (notifikasi butuh iOS 16.4 ke atas dan aplikasi harus dipasang dulu).

## Memperbarui promo

Semua promo ada di `data/promos.json`. Setiap promo:

| Kolom | Isi |
|---|---|
| `id` | Unik dan tetap. Id baru = ditandai "Baru" dan memicu notifikasi bagi yang mengikuti aplikasinya. |
| `category` | `kereta`, `bus`, atau `makanan` |
| `app`, `title`, `detail` | Nama aplikasi, judul, syarat singkat |
| `code`, `discount`, `minSpend` | `null` bila tidak ada |
| `validUntil` | `YYYY-MM-DD`, atau `null` bila tidak dicantumkan |
| `url` | Halaman sumber yang benar-benar dicek |
| `verified` | `true` hanya bila dicek dari sumber resmi atau media yang terbit baru-baru ini |
| `addedAt` | Tanggal promo masuk papan |

Ubah juga `updated` di bagian atas. Aplikasi mengambil berkas ini lewat jaringan lebih dulu, jadi perubahan langsung terlihat saat online.

Promo yang Anda catat sendiri lewat tombol **Catat promo baru** disimpan di perangkat (localStorage), tidak ikut ke berkas ini.

## Cara kerja pemantauan

- **Penanda Baru**: promo yang id-nya belum pernah Anda lihat, dari aplikasi yang Anda ikuti.
- **Promo tersimpan**: tekan "Pantau promo ini" di detail. Tab Pantau menghitung yang tinggal 3 hari atau kurang.
- **Notifikasi saat dibuka**: pengingat promo pantauan yang hampir habis, sekali sehari per promo.
- **Notifikasi latar belakang**: memakai Periodic Background Sync (Chrome, aplikasi terpasang). Browser yang memutuskan jadwalnya, sekitar 12 jam sekali, jadi bukan seketika. Browser lain hanya memberi tahu saat aplikasi dibuka.

## Catatan

- Ikon `icons/` adalah placeholder (huruf "a"). Ganti bila logo resmi tersedia.
- Arah desain dan alasan setiap keputusan: `DESIGN.md`.
