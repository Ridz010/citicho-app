-- CitiCho · PHASE 02-04: akun, profil, tenggat pribadi, dan kapasitas mingguan.
--
-- Satuan waktu selalu menit bulat dan kelipatan 30 (satu sel jadwal).
-- Setiap tabel dilindungi Row Level Security: baris hanya dapat dibaca dan
-- diubah oleh pemiliknya. Kunci service role tidak dipakai untuk membaca data
-- pengguna; ia hanya dipakai server untuk menyiapkan akun demo.

-- ---------------------------------------------------------------------------
-- Fungsi bantu
-- ---------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profil: satu baris per akun, dibuat otomatis saat pendaftaran.
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null
    check (char_length(btrim(display_name)) between 1 and 60),
  -- Kapasitas bawaan per minggu. Null berarti pengguna belum mengisinya.
  weekly_capacity_minutes integer
    check (
      weekly_capacity_minutes between 30 and 6720
      and weekly_capacity_minutes % 30 = 0
    ),
  -- Hari kerja ISO: 1 = Senin ... 7 = Minggu.
  work_days smallint[] not null default '{1,2,3,4,5,6}'
    check (
      cardinality(work_days) between 1 and 7
      and work_days <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]
    ),
  time_zone text not null default 'Asia/Jakarta'
    check (char_length(time_zone) between 1 and 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_name text := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(
      case
        when requested_name <> '' then requested_name
        else split_part(coalesce(new.email, 'Pengguna'), '@', 1)
      end,
      60
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Tenggat pribadi
-- ---------------------------------------------------------------------------

create table public.deadlines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  due_date date not null,
  estimated_minutes integer not null
    check (estimated_minutes between 30 and 6000 and estimated_minutes % 30 = 0),
  completed_minutes integer not null default 0
    check (completed_minutes >= 0 and completed_minutes % 30 = 0),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deadlines_progress_within_estimate
    check (completed_minutes <= estimated_minutes)
);

create index deadlines_owner_due_idx on public.deadlines (owner_id, due_date);

create or replace function public.bump_deadline_version()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  return new;
end;
$$;

create trigger deadlines_bump_version
  before update on public.deadlines
  for each row execute function public.bump_deadline_version();

-- ---------------------------------------------------------------------------
-- Kapasitas khusus per minggu (menimpa kapasitas bawaan di profil)
-- ---------------------------------------------------------------------------

create table public.weekly_capacities (
  owner_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  capacity_minutes integer not null
    check (capacity_minutes between 30 and 6720 and capacity_minutes % 30 = 0),
  updated_at timestamptz not null default now(),
  primary key (owner_id, week_start)
);

create trigger weekly_capacities_touch_updated_at
  before update on public.weekly_capacities
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Catatan pemakaian asisten AI, dipakai untuk membatasi jumlah permintaan.
-- ---------------------------------------------------------------------------

create table public.ai_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  feature text not null check (feature in ('parse_deadline', 'weekly_brief')),
  created_at timestamptz not null default now()
);

create index ai_requests_user_time_idx on public.ai_requests (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.deadlines enable row level security;
alter table public.weekly_capacities enable row level security;
alter table public.ai_requests enable row level security;

create policy "profiles: owner reads" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: owner inserts" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles: owner updates" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "deadlines: owner reads" on public.deadlines
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "deadlines: owner inserts" on public.deadlines
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "deadlines: owner updates" on public.deadlines
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "deadlines: owner deletes" on public.deadlines
  for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "weekly_capacities: owner reads" on public.weekly_capacities
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "weekly_capacities: owner inserts" on public.weekly_capacities
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "weekly_capacities: owner updates" on public.weekly_capacities
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "weekly_capacities: owner deletes" on public.weekly_capacities
  for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "ai_requests: owner reads" on public.ai_requests
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "ai_requests: owner inserts" on public.ai_requests
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Pengunjung tanpa sesi tidak membutuhkan akses apa pun ke tabel aplikasi.
revoke all on public.profiles, public.deadlines, public.weekly_capacities, public.ai_requests from anon;
