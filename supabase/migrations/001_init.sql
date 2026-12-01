-- StudyBuddy Initial Schema (PRD Bagian 19 + Supabase Postgres Best Practices)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text,
  foto_url text,
  dibuat_pada timestamptz not null default now()
);

create table if not exists public.study_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  judul text not null,
  mapel text,
  jenjang text check (jenjang in ('SMP', 'SMA')),
  catatan text not null,
  hasil jsonb not null,
  dibuat_pada timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  study_set_id uuid not null references public.study_sets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  skor int not null check (skor >= 0),
  total int not null check (total > 0),
  dibuat_pada timestamptz not null default now()
);

-- Aktifkan Row Level Security (RLS) di semua tabel
alter table public.profiles enable row level security;
alter table public.study_sets enable row level security;
alter table public.quiz_attempts enable row level security;

-- Kebijakan akses per pengguna untuk role authenticated (memakai subquery (select auth.uid()) untuk performa)
drop policy if exists "profil milik sendiri" on public.profiles;
create policy "profil milik sendiri" on public.profiles
  for all
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "riwayat milik sendiri" on public.study_sets;
create policy "riwayat milik sendiri" on public.study_sets
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "skor milik sendiri" on public.quiz_attempts;
create policy "skor milik sendiri" on public.quiz_attempts
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Pastikan role authenticated memiliki izin tabel di Data API
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.study_sets to authenticated;
grant select, insert, update, delete on public.quiz_attempts to authenticated;

-- Trigger otomatis membuat profil saat user pertama kali masuk dengan Google
create or replace function public.buat_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nama, foto_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
  set nama = excluded.nama,
      foto_url = excluded.foto_url;
  return new;
end;
$$;

revoke execute on function public.buat_profil() from public, anon, authenticated;

drop trigger if exists saat_user_baru on auth.users;
create trigger saat_user_baru
  after insert on auth.users
  for each row execute function public.buat_profil();

-- Indeks untuk foreign key dan kueri riwayat
create index if not exists study_sets_user_waktu on public.study_sets (user_id, dibuat_pada desc);
create index if not exists quiz_attempts_set on public.quiz_attempts (study_set_id);
create index if not exists quiz_attempts_user on public.quiz_attempts (user_id);
