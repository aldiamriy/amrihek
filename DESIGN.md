# amrihek: arah desain

Ditranskripsi dari jawaban pemilik (12 Des 2026). Pemilik memilih arah; agen hanya merapikan.

- **Produk**: PWA pribadi untuk memantau promo pesawat, kereta, bus, makanan, minuman, barang, dan pakaian dari berbagai aplikasi.
- **Nama**: amrihek. Logo belum ditentukan: sementara wordmark teks dan ikon huruf "a" (placeholder, ganti bila ada logo resmi).
- **Arah visual**: papan jadwal stasiun. Tegas dan informatif, tipografi kuat seperti papan keberangkatan, satu warna aksen, kartu promo seperti tiket sobek.
- **Dial**: ENERGY 2 / RHYTHM 2 / MOTION 1
- **Revisi 12 Des 2026 (arahan pemilik)**: "ui kurang ok gelap, saya mau terang, palet yang menarik seperti pastel". Tema terang jadi bawaan, palet pastel. Catatan R-01/R-37: palet pastel termasuk pola yang perlu alasan; pemilik memintanya langsung, jadi dicatat sebagai arahan pemilik dan pastel diberi fungsi: satu warna per kategori.

## Keputusan dan alasannya (R-31)

| Keputusan | Alasan satu baris |
|---|---|
| Kertas `#FBF7F1`, permukaan putih, tinta `#1E2230` (terang, bawaan) | Arahan pemilik: terang. Tinta biru-tua lebih lembut dari hitam murni di atas pastel; kontras 14:1 lebih. |
| Sembilan pastel kategori: pesawat `#CFE4FF`, kereta `#C9EFD8`, bus `#FFD9BF`, makanan `#F5D0E8`, minuman `#FFEFA8`, barang `#DCD6FF`, pakaian `#BDE6EE`, penginapan `#E2F3B6`, hiburan `#FFD0D9` | Pastel bukan hiasan: tiap kategori punya warna ubin sendiri supaya baris bisa dipindai sekilas. Semua memakai teks tinta, kontras 11:1 ke atas. |
| Aksen koral `#FF8A73` | Satu aksen untuk "segera berakhir" dan label "Besar": hal yang menuntut tindakan cepat. Kontras tinta di atasnya 6,9:1. |
| Ubin jam tetap gelap `#1E2230` dengan angka kuning `#FFC94A` | Satu-satunya ubin gelap: jam papan keberangkatan, titik fokus masthead. |
| Garis empat warna di bawah masthead | Legenda warna kategori sekaligus motif rel; menggantikan garis kuning lama. |
| Ikon kategori digambar sendiri (pesawat, kereta, bus, sendok-garpu, gelas, tas belanja, kaos, tempat tidur, karcis) | Bentuk isi penuh supaya terbaca di ubin kecil; tiap ikon menggambarkan isi kategorinya, bukan pustaka ikon generik. |
| Tema gelap tetap ada lewat tombol | R-21/R-34: pilihan pengguna, bukan bawaan. |
| Barlow Condensed untuk judul, Barlow untuk teks | Barlow berakar pada huruf rambu jalan; versi condensed muat banyak info dalam satu baris papan. |
| IBM Plex Mono untuk kode promo dan jam | Kode promo harus membedakan 0/O dan 1/l; angka jam harus lebar sama. |
| Ubin flap (KA / BUS / MKN) | Motif identitas: ubin split-flap papan keberangkatan, dipakai untuk kategori dan jam. |
| Daftar berbaris, bukan grid kartu | Promo dibaca seperti jadwal: dipindai per baris, diurutkan menurut waktu berakhir. |
| Potongan tiket di dialog detail | Kode promo adalah "tiket" yang disalin; garis sobek menandai bagian yang bisa diambil. |
| Gerak hanya hover/tekan | MOTION 1: data harus diam supaya mudah dipindai. |
