# TPQ Digital (Next.js + Supabase)

## Pemasangan
1. Pasang Node.js 22+ (https://nodejs.org).
2. Buat proyek di https://supabase.com → New project.
3. Supabase → SQL Editor → tempel isi `supabase/schema.sql` → Run.
4. Supabase → Authentication → Users → Add user (email + kata sandi) untuk admin/ustadz.
   (Authentication → Providers → Email: matikan "Confirm email" agar mudah.) Matikan juga pendaftaran umum: Authentication → Sign In / Providers → nonaktifkan "Allow new users to sign up".
5. Supabase → Project Settings → API: salin Project URL dan anon public key.
6. Salin `.env.local.example` menjadi `.env.local`, isi dua nilai tersebut.
7. Jalankan: `npm install` lalu `npm run dev` → buka http://localhost:3000
8. Deploy: unggah ke GitHub → import di https://vercel.com → isi dua Environment Variables yang sama → Deploy.
"# Aplikasi_Web_TPQ_AS-Syafiiyah" 
"# Aplikasi_Web_TPQ_As_Syafiiyah" 
