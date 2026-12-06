# Menghubungkan NPX E-Commerce ke Supabase (project baru)

Katalog sengaja **kosong**. Produk hanya muncul setelah penjual menambahkannya
lewat `seller.html`, lalu tersimpan di Supabase dan tampil di akun pembeli.

## 1. Buat project

1. Buka https://supabase.com/dashboard → **New project** (nama mis. `npx-ecommerce`).
2. Tunggu sampai status project *Ready*.

## 2. Jalankan skema

3. Di project baru, buka **SQL Editor → New query**, tempel seluruh isi
   [`supabase/schema.sql`](supabase/schema.sql), lalu **Run**.
   Ini membuat tabel `shop_products` dan `shop_orders` (keduanya kosong),
   RLS, grant akses, dan Realtime.

## 3. Ambil kunci publishable

4. **Project Settings → API** → salin:
   - **Project URL** (https://xxxx.supabase.co)
   - **Publishable key** (`sb_publishable_...`)
   Jangan pakai `service_role` / secret key di frontend.

## 4. Isi konfigurasi

5. Edit [`assets/js/npx-config.js`](assets/js/npx-config.js):

```js
window.NPX_CONFIG = {
  supabaseUrl: 'https://xxxx.supabase.co',
  supabaseKey: 'sb_publishable_....'
};
```

## 5. Izinkan redirect login penjual

6. **Authentication → URL Configuration** → tambahkan ke *Redirect URLs*
   alamat halaman login kamu, mis.:
   `http://localhost:8080/login.html` dan `https://domainkamu/login.html`.

## 6. Cara pakai

- **Pembeli**: buka `index.html` / `products.html`. Katalog kosong sampai
  penjual menambah produk.
- **Penjual**: buka `login.html`, pilih **Penjual**, masukkan email sungguhan,
  klik **Kirim kode ke email**.
  - Jika email template Supabase masih memakai magic link, klik tautan di email
    untuk masuk (kamu akan dibalik ke dashboard penjual).
  - Jika ingin kode 6 digit, ubah email template *Magic Link* di Supabase agar
    memuat `{{ .Token }}`, lalu masukkan kode di halaman login.
- Setelah masuk, buka `seller.html → Produk Saya → Tambah produk`.
  Produk langsung tampil di halaman pembeli (Realtime + segar ulang tiap
  menit / saat halaman dibuka).

## Catatan keamanan

- RLS mengizinkan siapa pun **membaca** produk aktif, tetapi hanya penjual
  yang **login** yang boleh menulis/menghapus produknya sendiri
  (`owner_email = email dari JWT`).
- Tidak ada data contoh, angka "terjual", rating, ulasan, atau pesanan palsu.
