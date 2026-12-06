-- NPX E-Commerce — skema Supabase untuk project BARU.
-- Jalankan sekali di SQL Editor project baru. Tabel sengaja dikosongkan:
-- penjual yang akan mengisi produk lewat dashboard.

-- ---------------------------------------------------------------------------
-- 1. Katalog produk
-- ---------------------------------------------------------------------------
create table if not exists public.shop_products (
  id            text primary key,
  owner_email   text not null,
  name          text not null check (char_length(btrim(name)) between 1 and 200),
  shop          text not null default 'bloom',
  category      text not null default 'buket',
  image         text not null default 'assets/img/placeholder.jpg',
  variants      jsonb not null default '[]'::jsonb,
  price         numeric(12, 2) not null default 0 check (price >= 0),
  original_price numeric(12, 2),
  stock         integer not null default 0 check (stock >= 0),
  badge         text,
  description   text not null default '',
  specs         jsonb not null default '[]'::jsonb,
  tags          jsonb not null default '[]'::jsonb,
  free_shipping boolean not null default false,
  flash         boolean not null default false,
  active        boolean not null default true,
  sku           text,
  condition     text not null default 'Baru',
  weight        numeric(10, 2) not null default 0 check (weight >= 0),
  variant_label text not null default 'Pilihan',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists shop_products_active_created_idx
  on public.shop_products (active, created_at desc);
create index if not exists shop_products_category_idx
  on public.shop_products (category) where active;
create index if not exists shop_products_owner_idx
  on public.shop_products (owner_email);

-- ---------------------------------------------------------------------------
-- 2. Pesanan (kosong sampai ada checkout sungguhan)
-- ---------------------------------------------------------------------------
create table if not exists public.shop_orders (
  id         text primary key,
  email      text not null check (char_length(email) between 5 and 254),
  items      jsonb not null default '[]'::jsonb,
  total      numeric(12, 2) not null default 0 check (total >= 0),
  status     text not null default 'baru'
             check (status in ('baru', 'dibayar', 'dikirim', 'selesai', 'batal')),
  created_at timestamptz not null default now()
);

create index if not exists shop_orders_email_idx on public.shop_orders (email);

-- ---------------------------------------------------------------------------
-- 3. RLS — akses minimum
-- ---------------------------------------------------------------------------
alter table public.shop_products enable row level security;
alter table public.shop_orders  enable row level security;

-- Butuh GRANT eksplisit: tabel baru tidak lagi otomatis diekspos ke Data API.
-- Supabase memberi privilege bawaan (TRUNCATE, TRIGGER, ...); cabut dulu,
-- lalu berikan hanya yang benar-benar dipakai aplikasi.
grant usage on schema public to anon, authenticated;
revoke all on table public.shop_products from anon, authenticated;
revoke all on table public.shop_orders from anon, authenticated;
grant select on public.shop_products to anon;
grant select, insert, update, delete on public.shop_products to authenticated;
grant select, insert on public.shop_orders to anon, authenticated;

-- Mode akun demo: masuk/daftar cukup pakai email, tanpa sesi Supabase.
-- Supaya produk tetap tersimpan, anon perlu menulis. Ini khusus demo,
-- bukan pengamanan sungguhan: siapa pun bisa mengubah data katalog.
grant insert, update, delete on public.shop_products to anon;

-- Pembeli (dan siapa pun) boleh melihat produk aktif.
drop policy if exists shop_products_read on public.shop_products;
create policy shop_products_read on public.shop_products
  for select to anon, authenticated
  using (active);

-- Hanya penjual yang login (JWT email cocok) yang boleh tulis produknya sendiri.
drop policy if exists shop_products_insert on public.shop_products;
create policy shop_products_insert on public.shop_products
  for insert to authenticated
  with check (owner_email = (select auth.jwt() ->> 'email'));

drop policy if exists shop_products_update on public.shop_products;
create policy shop_products_update on public.shop_products
  for update to authenticated
  using (owner_email = (select auth.jwt() ->> 'email'))
  with check (owner_email = (select auth.jwt() ->> 'email'));

drop policy if exists shop_products_delete on public.shop_products;
create policy shop_products_delete on public.shop_products
  for delete to authenticated
  using (owner_email = (select auth.jwt() ->> 'email'));

-- Tulisan dari akun demo (anon). Batasi hanya email berisi tanda @.
drop policy if exists shop_products_demo_insert on public.shop_products;
create policy shop_products_demo_insert on public.shop_products
  for insert to anon
  with check (owner_email ~ '^[^@[:space:]]+@[^@[:space:]]+$');

drop policy if exists shop_products_demo_update on public.shop_products;
create policy shop_products_demo_update on public.shop_products
  for update to anon
  using (true)
  with check (owner_email ~ '^[^@[:space:]]+@[^@[:space:]]+$');

drop policy if exists shop_products_demo_delete on public.shop_products;
create policy shop_products_demo_delete on public.shop_products
  for delete to anon
  using (true);

-- Order: pembeli boleh membuat pesanan, dan melihat pesanannya sendiri setelah login.
drop policy if exists shop_orders_insert on public.shop_orders;
create policy shop_orders_insert on public.shop_orders
  for insert to anon, authenticated
  with check (char_length(email) between 5 and 254);

drop policy if exists shop_orders_read_own on public.shop_orders;
create policy shop_orders_read_own on public.shop_orders
  for select to authenticated
  using (email = (select auth.jwt() ->> 'email'));

-- ---------------------------------------------------------------------------
-- 4. updated_at otomatis
-- ---------------------------------------------------------------------------
create or replace function public.npx_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.npx_set_updated_at() from public, anon, authenticated;

drop trigger if exists shop_products_updated_at on public.shop_products;
create trigger shop_products_updated_at
  before update on public.shop_products
  for each row execute function public.npx_set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Realtime — katalog pembeli langsung berubah saat penjual menambah produk
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'shop_products'
  ) then
    alter publication supabase_realtime add table public.shop_products;
  end if;
end $$;

-- Sengaja TIDAK ada INSERT contoh. Katalog tetap kosong sampai penjual mengisi.
