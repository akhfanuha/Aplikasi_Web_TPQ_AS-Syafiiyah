-- Jalankan seluruh isi file ini. GANTI email di bawah dengan email akun admin.
begin;

create table if not exists public.admin (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admin enable row level security; -- tanpa policy: tidak bisa diakses dari aplikasi

insert into public.admin
select id from auth.users where lower(email) = lower('akhfa227@gmail.com')
on conflict do nothing;

-- Batalkan semua kalau belum ada admin (email salah)
do $$ begin
  if not exists (select 1 from public.admin) then
    raise exception 'Email admin tidak ditemukan. Periksa di Authentication > Users.';
  end if;
end $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

grant usage on schema public to authenticated;
grant select, insert, update, delete
on public.kelas, public.santri, public.absensi, public.hafalan, public.spp to authenticated;

do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('kelas','santri','absensi','hafalan','spp') loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

alter table public.kelas enable row level security;
alter table public.santri enable row level security;
alter table public.absensi enable row level security;
alter table public.hafalan enable row level security;
alter table public.spp enable row level security;

create policy baca on public.kelas for select to authenticated using (true);
create policy kelola on public.kelas for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy baca on public.santri for select to authenticated using (true);
create policy kelola on public.santri for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy semua on public.absensi for all to authenticated using (true) with check (true);
create policy semua on public.hafalan for all to authenticated using (true) with check (true);
create policy khusus_admin on public.spp for all to authenticated using (public.is_admin()) with check (public.is_admin());

commit;
