# NPX × Arcade — handoff

## Yang berubah
- **Tema:** seluruh 11 halaman memakai Arcade (Bungee + RGB split, Chivo 900, Silkscreen untuk angka, ground aubergine, ember + acid, CRT grille, hard offset shadow). Font lama Geologica diganti.
- **Produk:** semua foto buket bunga di katalog (`assets/img/products/bq-*.jpg`, `assets/img/dummy/sn-*.jpg`, `pins/`, hero/promo, shop, placeholder) ditimpa dengan tujuh foto buket snack asli milik penjual. Nama, harga, stok, varian, ulasan, dan ID produk tidak diubah.
- **Hubungi Kami:** alamat dua toko tidak lagi menumpuk dengan `<br>`. Sekarang satu blok dengan dua kartu (nama toko, alamat, jam buka) dan tautan email `mailto:`.
- **Beranda (permintaan terakhir):** foto dipangkas. Hero hanya satu foto (miniatur dan foto mengambang dihapus), ticker jadi teks harga tanpa foto, galeri mosaic dihapus, tangga harga tanpa thumbnail, rak 3 sampel, harga jadi pernyataan tanpa foto, dan "terlaris" 4 kartu. Headline dan satu kalimat dikembalikan agar hero tetap punya pesan.
- **Mast NPX:** kini terang (dot ember), tidak lagi band gelap menjelang footer.
- **Tidak dihapus:** semua tautan (57/57), field (22/22), hook script (152/152), dan wiring JS lain. Countdown tengah malam yang tanpa penawaran dihapus dan dicatat di stamp.

## File yang disentuh
- `assets/css/tokens.css`, `assets/css/base.css`, `assets/css/style.css` — sistem Arcade.
- `assets/js/app.js` — struktur footer Hubungi Kami.
- `assets/js/data.js`, `assets/js/vantage-data.js`, `assets/js/home.js` — path foto snack, urutan kartu.
- `index.html` — foto hero/compare/price, slot, copy, hapus countdown.
- 11 file `.html` — tautan font Arcade; sebagian diberi penanda `page-hero` untuk hero bar ringkas.
- `assets/img/snack/` — tujuh foto asli baru; `assets/img/products/`, `assets/img/dummy/`, `assets/img/pins/`, `assets/img/hero/`, `assets/img/promo/`, `assets/img/shops/` — foto lama ditimpa. File asli di root tetap ada.

## Foto natural, tanpa AI
Tidak ada foto yang dihasilkan AI. Sumber foto:
- **Buket snack:** foto WhatsApp asli penjual (`assets/img/snack/`).
- **Produk bengkel:** salinan foto Pinterest yang natural (`assets/img/pins/ot-01`, `ot-02`, `ot-04`, `ot-06`, `ot-07`).
- Formulir penjual menawarkan 12 pilihan foto natural tersebut, plus kolom URL foto sendiri.

## Formulir penjual & katalog lintas akun
- Field baru: SKU/kode produk, kondisi (Baru/Original/Bekas), berat gram, baris spesifikasi dinamis (bisa ditambah), tag, nama pilihan varian, dan URL foto.
- Data tersimpan di localStorage **dan** dikirim ke `shop_products` Supabase.
- Saat halaman dibuka, baris `seller-*` dari Supabase digabung ke `NPXData.products` sehingga tampil di katalog pembeli maupun dashboard, bukan hanya di perangkat yang menambahkan. Event `npx:catalog-change` memicu render ulang beranda dan halaman produk.
- `seller-catalog.sync()` tidak lagi menghapus produk yang berasal dari Supabase.

## Foto yang dipakai
| Slot | Ukuran | Isi |
| --- | --- | --- |
| `assets/img/snack/buket-biru.jpg` | 736×912 | Hero, shop Roku Star, produk bq-06/09 |
| `assets/img/snack/buket-putih.jpg` | 736×736 | Banding kiri, box cokelat |
| `assets/img/snack/buket-coklat.jpg` | 736×736 | Figure harga, produk bq-01/10 |
| `assets/img/snack/buket-pink.jpg` | 736×981 | Banding kanan, jajan viral |
| `assets/img/snack/buket-kuning.jpg` | 736×981 | Produk bq-02/08/12 |
| `assets/img/snack/keripik-mangkok.jpg` | 736×1104 | Produk keripik & toples |
| `assets/img/snack/keripik-kantong.jpg` | 736×736 | Produk box snack |

Dua foto lain yang dikirim (gelang dan jam tangan) tidak dipakai karena bukan buket snack. Foto buket pink memuat mawar di sudut; crop memakai bagian permen.

## Sweep
- Sebelum: Floor 10 FAIL · Reflex 27.
- Sesudah: **Floor 0 FAIL · Reflex 0** · 12 waived (44c, 59) · 3 answered (F4, F15) · 19 dismissed · 11 note.
- Kept: 57/57 tautan · 22/22 field · 152/152 hook script · 34/35 heading (1 dicatat di stamp).
- Review konteks-baru: general subagent, 5 temuan, 5 resolved.
- Perbandingan: `.hallmark/compare.html`.

## Catatan keamanan (masih berlaku)
- Login demo bukan autentikasi sungguhan. Sebelum produksi: aktifkan OTP sebagai syarat masuk, batasi INSERT `shop_orders` ke `authenticated`, dan batasi tulis `shop_products` ke penjual terautentikasi.
- Kunci publishable saja; jangan taruh service role key di file statis.

## Yang perlu penjual
1. Foto asli resolusi lebih besar (minimal 1200 px sisi panjang) untuk hero dan kartu; tujuh foto saat ini 736 px dan masih tajam di 1440, tetapi bisa ditingkatkan.
2. Harga, stok, dan deskripsi di Supabase masih contoh; perbarui dari dashboard.
3. Logo final: `assets/img/logo.png` masih logo placeholder "N"; ganti dengan mark toko.
