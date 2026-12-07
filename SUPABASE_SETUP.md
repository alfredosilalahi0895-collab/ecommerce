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

## 5. Login dan daftar

Halaman `login.html` punya dua pilihan: **Masuk** dan **Daftar**, lalu di bawah
kolom email ada pilihan peran: **Belanja** (default) atau **Berjualan**. Cukup
memasukkan alamat email yang berisi tanda `@` — tanpa kata sandi dan tanpa kode
OTP. Sesi akun disimpan di browser, sedangkan produk dan pesanan tetap ditulis
ke Supabase, dan email + perannya tercatat di tabel **`shop_users`**
(Table Editor → `shop_users`). Tabel ini berbeda dengan halaman
Authentication → Users, yang hanya berisi akun Auth asli bermodel OTP.

Akun **Belanja** tidak melihat menu dashboard penjual. Pilih **Berjualan**
untuk membuka `seller.html`; peran bisa diganti dengan masuk ulang.

Penjual yang masuk atau daftar langsung mendapat profil toko di tabel
**`seller_profiles`** dengan nama "Toko <nama akun>". Data awalnya berupa nilai
contoh dan bisa diubah di menu **Toko Saya → Ubah profil**. Produk baru
otomatis masuk ke toko ini; produk lama yang masih memakai toko contoh ikut
dipindahkan saat toko dibuat.

Karena tidak memakai magic link, pengaturan *Redirect URLs* tidak diperlukan
untuk alur ini.

## 6. Cara pakai

- Buka `login.html`, pilih **Masuk** atau **Daftar**, isi email, lalu kirim.
- Setiap akun demo bisa membuka `seller.html` lewat menu **Saya → Dashboard
  Penjual**, lalu menambah produk di **Produk Saya → Tambah produk**.
- Produk langsung tampil di halaman pembeli (Realtime + segar ulang tiap
  menit / saat halaman dibuka).
- Katalog sengaja kosong sampai penjual menambah produk.
- Tombol **Lanjut ke Pembayaran** di checkout membuka `payment.html`. Di sana
  pembeli melihat instruksi VA/QRIS/COD lalu memilih **Konfirmasi pembayaran**
  atau **Batalkan pesanan**. Alur berhenti di halaman ini.

## Catatan keamanan

- Ini **mode demo**: RLS mengizinkan pembaca anon dan juga menulis/menghapus
  produk, akun, serta profil toko oleh anon asalkan `owner_email` berisi `@`.
  Siapa pun bisa mengubah data, jangan dipakai untuk toko sungguhan tanpa
  mengganti autentikasi.
- Kunci publishable saja; jangan pernah taruh `service_role` di file statis.
- Tidak ada data contoh, angka "terjual", rating, ulasan, atau pesanan palsu.
