-- =====================================================================
-- SMP IT Al Huda: skema Supabase. Jalankan SEKALI di SQL Editor.
-- =====================================================================

-- 1) Tabel -------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  email      text,
  is_owner   boolean not null default false,
  created_at timestamptz not null default now()
);

-- Semua data aplikasi (17 tabel + users + permintaan) disimpan sebagai dokumen.
-- Tipe json (bukan jsonb) dipakai agar urutan kunci tidak berubah.
create table if not exists public.docs (
  col        text not null,
  id         text not null,
  data       json not null,
  updated_at timestamptz not null default now(),
  primary key (col, id),
  constraint docs_col_valid check (col in (
    't_kegiatan','t_program','t_kelas','t_mapel','t_nilai','t_guru','t_siswa','t_absensi',
    't_pelanggaran','t_prestasi','t_inventaris','t_pinjam','t_kerusakan','t_perbaikan',
    't_alumni','t_jurnal','t_konseling','users','permintaan')),
  constraint docs_size check (octet_length(data::text) < 500000)
);

-- 2) Profil otomatis; pendaftar PERTAMA menjadi pemilik (Administrator) ---
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.profiles)
     and not exists (
       select 1
       from public.docs
       where col = 't_guru'
         and lower(trim(data->>'email')) = lower(trim(new.email))
     ) then
    raise exception 'email_not_registered_as_educator';
  end if;

  insert into public.profiles (id, name, email, is_owner)
  values (
    new.id,
    coalesce(
      (
        select data->>'nama'
        from public.docs
        where col = 't_guru'
          and lower(trim(data->>'email')) = lower(trim(new.email))
        limit 1
      ),
      nullif(new.raw_user_meta_data->>'name',''),
      split_part(new.email,'@',1)
    ),
    new.email,
    not exists (select 1 from public.profiles)
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if lower(trim(new.email)) <> lower(trim(old.email))
     and not exists (
       select 1
       from public.profiles
       where id = new.id and is_owner
     )
     and not exists (
       select 1
       from public.docs
       where col = 't_guru'
         and lower(trim(data->>'email')) = lower(trim(new.email))
     ) then
    raise exception 'email_not_registered_as_educator';
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_email_change on auth.users;
create trigger on_auth_user_email_change before update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- 3) Peran dan hak tulis ------------------------------------------------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select r from (
    select case
      when exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_owner) then 'admin'
      else (
        select d.data->>'role'
        from public.docs d
        where d.col = 'users'
          and d.id = auth.uid()::text
          and exists (
            select 1
            from public.docs g
            join auth.users u on u.id = auth.uid()
            where g.col = 't_guru'
              and lower(trim(g.data->>'email')) = lower(trim(u.email))
          )
      )
    end as r
  ) x
  where r in ('admin','kurikulum','kesiswaan','sarpras','guru')
$$;

create or replace function public.can_write(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when public.my_role() is null then false
    when public.my_role() = 'admin' then true
    else public.my_role() = any (
      case c
        when 't_kegiatan'    then array['kurikulum','kesiswaan','sarpras']
        when 't_program'     then array['kurikulum','kesiswaan','sarpras']
        when 't_kelas'       then array['kurikulum','kesiswaan']
        when 't_mapel'       then array['kurikulum']
        when 't_nilai'       then array['kurikulum','guru']
        when 't_guru'        then array['kurikulum']
        when 't_siswa'       then array['kesiswaan']
        when 't_absensi'     then array['kesiswaan','guru']
        when 't_pelanggaran' then array['kesiswaan']
        when 't_prestasi'    then array['kesiswaan']
        when 't_inventaris'  then array['sarpras']
        when 't_pinjam'      then array['sarpras']
        when 't_kerusakan'   then array['sarpras','guru']
        when 't_perbaikan'   then array['sarpras']
        when 't_alumni'      then array['kesiswaan']
        when 't_jurnal'      then array['guru','kurikulum']
        when 't_konseling'   then array['kesiswaan','guru']
        else array[]::text[]            -- users: hanya admin
      end)
  end
$$;

-- 4) Row Level Security -------------------------------------------------
alter table public.profiles enable row level security;
alter table public.docs     enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (true);
-- Tidak ada kebijakan tulis pada profiles: nama/peran tidak bisa dipalsukan dari klien.

drop policy if exists docs_select on public.docs;
create policy docs_select on public.docs for select to authenticated using (
  case
    when col = 'permintaan'  then (public.my_role() = 'admin' or id = auth.uid()::text)
    when col = 'users'       then true
    when col = 't_konseling' then public.my_role() in ('admin','kesiswaan','guru')
    else public.my_role() is not null
  end
);

drop policy if exists docs_insert on public.docs;
create policy docs_insert on public.docs for insert to authenticated with check (
  case when col = 'permintaan' then (id = auth.uid()::text or public.my_role() = 'admin')
       else public.can_write(col) end
);

drop policy if exists docs_update on public.docs;
create policy docs_update on public.docs for update to authenticated
using (
  case when col = 'permintaan' then (id = auth.uid()::text or public.my_role() = 'admin')
       else public.can_write(col) end
)
with check (
  case when col = 'permintaan' then (id = auth.uid()::text or public.my_role() = 'admin')
       else public.can_write(col) end
);

drop policy if exists docs_delete on public.docs;
create policy docs_delete on public.docs for delete to authenticated using (
  case when col = 'permintaan' then (id = auth.uid()::text or public.my_role() = 'admin')
       else public.can_write(col) end
);

-- 5) Hak akses API (anon tidak mendapat apa-apa) -----------------------
revoke all on public.docs, public.profiles from anon;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.profiles to authenticated;

-- 6) Realtime -----------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs'
  ) then
    alter publication supabase_realtime add table public.docs;
  end if;
end $$;
