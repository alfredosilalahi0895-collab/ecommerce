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
-- 2b. Akun demo (masuk/daftar tanpa OTP)
-- ---------------------------------------------------------------------------
create table if not exists public.shop_users (
  email      text primary key,
  name       text not null,
  role       text not null default 'buyer' check (role in ('buyer', 'seller')),
  provider   text not null default 'demo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

-- Akun demo: email + peran tercatat di tabel shop_users (bukan auth.users).
alter table public.shop_users enable row level security;
revoke all on table public.shop_users from anon, authenticated;
grant select, insert, update on public.shop_users to anon, authenticated;

drop policy if exists shop_users_read on public.shop_users;
create policy shop_users_read on public.shop_users
  for select to anon, authenticated
  using (true);

drop policy if exists shop_users_insert on public.shop_users;
create policy shop_users_insert on public.shop_users
  for insert to anon, authenticated
  with check (email ~ '^[^@[:space:]]+@[^@[:space:]]+$' and role in ('buyer', 'seller'));

drop policy if exists shop_users_update on public.shop_users;
create policy shop_users_update on public.shop_users
  for update to anon, authenticated
  using (true)
  with check (email ~ '^[^@[:space:]]+@[^@[:space:]]+$' and role in ('buyer', 'seller'));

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

drop trigger if exists shop_users_updated_at on public.shop_users;
create trigger shop_users_updated_at
  before update on public.shop_users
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

-- ---------------------------------------------------------------------------
-- 6. Profil penjual — sumber data toko (alamat, jam buka, kontak, dll.)
-- ---------------------------------------------------------------------------
create table if not exists public.seller_profiles (
  id              text primary key,
  owner_email     text not null unique,
  owner_name      text not null check (char_length(btrim(owner_name)) between 1 and 120),
  shop_name       text not null check (char_length(btrim(shop_name)) between 1 and 120),
  phone           text not null check (char_length(btrim(phone)) between 6 and 30),
  address         text not null check (char_length(btrim(address)) between 5 and 300),
  city            text not null check (char_length(btrim(city)) between 1 and 100),
  province        text not null check (char_length(btrim(province)) between 1 and 100),
  postal_code     text not null check (postal_code ~ '^[0-9]{4,6}$'),
  operating_hours text not null check (char_length(btrim(operating_hours)) between 3 and 120),
  description     text not null default '',
  logo_url        text,
  active          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists seller_profiles_active_idx
  on public.seller_profiles (active, created_at desc);

alter table public.seller_profiles enable row level security;
revoke all on table public.seller_profiles from anon, authenticated;
grant select on public.seller_profiles to anon, authenticated;
grant insert, update on public.seller_profiles to authenticated;

-- Mode akun demo: masuk/daftar penjual tanpa OTP langsung membuat toko.
-- Sama seperti shop_products/shop_users: anon boleh menulis selama
-- owner_email berupa alamat email. Ini khusus demo, bukan pengamanan sungguhan.
grant insert, update on public.seller_profiles to anon;

drop policy if exists seller_profiles_read on public.seller_profiles;
create policy seller_profiles_read on public.seller_profiles
  for select to anon, authenticated using (active);

drop policy if exists seller_profiles_insert on public.seller_profiles;
create policy seller_profiles_insert on public.seller_profiles
  for insert to authenticated
  with check (owner_email = (select auth.jwt() ->> 'email'));

drop policy if exists seller_profiles_update on public.seller_profiles;
create policy seller_profiles_update on public.seller_profiles
  for update to authenticated
  using (owner_email = (select auth.jwt() ->> 'email'))
  with check (owner_email = (select auth.jwt() ->> 'email'));

drop policy if exists seller_profiles_demo_insert on public.seller_profiles;
create policy seller_profiles_demo_insert on public.seller_profiles
  for insert to anon
  with check (owner_email ~ '^[^@[:space:]]+@[^@[:space:]]+$');

drop policy if exists seller_profiles_demo_update on public.seller_profiles;
create policy seller_profiles_demo_update on public.seller_profiles
  for update to anon
  using (true)
  with check (owner_email ~ '^[^@[:space:]]+@[^@[:space:]]+$');

drop trigger if exists seller_profiles_updated_at on public.seller_profiles;
create trigger seller_profiles_updated_at
  before update on public.seller_profiles
  for each row execute function public.npx_set_updated_at();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'seller_profiles'
  ) then
    alter publication supabase_realtime add table public.seller_profiles;
  end if;
end $$;

-- Sengaja TIDAK ada INSERT contoh. Katalog tetap kosong sampai penjual mengisi.
