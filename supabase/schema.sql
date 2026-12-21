create table if not exists kelas (
  id bigint generated always as identity primary key,
  nama text not null unique
);
create table if not exists santri (
  id bigint generated always as identity primary key,
  nama text not null,
  kelas_id bigint references kelas(id) on delete set null,
  wali text, telepon text, alamat text,
  aktif boolean default true,
  created_at timestamptz default now()
);
create table if not exists absensi (
  id bigint generated always as identity primary key,
  santri_id bigint not null references santri(id) on delete cascade,
  tanggal date not null,
  status text not null check (status in ('H','I','S','A')),
  unique (santri_id, tanggal)
);
create table if not exists hafalan (
  id bigint generated always as identity primary key,
  santri_id bigint not null references santri(id) on delete cascade,
  tanggal date not null default current_date,
  jenis text not null,
  detail text not null,
  nilai int check (nilai between 0 and 100),
  catatan text
);
create table if not exists spp (
  id bigint generated always as identity primary key,
  santri_id bigint not null references santri(id) on delete cascade,
  bulan text not null,
  jumlah int not null,
  lunas boolean default false,
  tgl_bayar date,
  unique (santri_id, bulan)
);
-- Keamanan: aktifkan RLS. Aturan aksesnya ada di peran.sql (jalankan setelah file ini)
alter table kelas enable row level security;
alter table santri enable row level security;
alter table absensi enable row level security;
alter table hafalan enable row level security;
alter table spp enable row level security;
insert into kelas (nama) values ('Iqra 1'),('Iqra 2'),('Iqra 3'),('Al-Quran') on conflict do nothing;
