# SMP IT Al Huda: Sistem Data Sekolah (Vercel + Supabase)

Arsitektur: **Vercel** (hosting statis) + **Supabase** (login, database Postgres, realtime).
Hak akses per peran ditegakkan di database lewat Row Level Security, bukan hanya di tampilan.

## Isi proyek
| Berkas | Fungsi |
|---|---|
| `index.html` | Tampilan dan gaya aplikasi, memuat skrip di bawah |
| `app.js` | Logika aplikasi (dari `sekolah.html` asli, tidak diubah) |
| `shim.js` | Penghubung aplikasi ke Supabase (data, realtime, login, unduhan) |
| `boot.js` | Layar masuk/daftar, lalu memuat `app.js` |
| `config.js` | URL dan anon key Supabase (WAJIB diisi) |
| `supabase/schema.sql` | Tabel, peran, kebijakan RLS, realtime |
| `vercel.json` | Header keamanan |
| `logo.png` | Taruh logo sekolah di sini (opsional) |

## Langkah singkat
1. Buat proyek di supabase.com, jalankan `supabase/schema.sql` di SQL Editor. Jika proyek sudah ada, jalankan ulang berkas ini untuk menerapkan aturan terbaru.
2. Isi `config.js` dengan Project URL dan anon key (Project Settings > API).
3. Upload ke GitHub, import ke vercel.com (Framework: Other, tanpa build command).
4. Tambahkan domain Vercel ke Supabase: Authentication > URL Configuration.
5. Buka situs dan daftarkan akun Administrator pertama. Pendaftar pertama otomatis menjadi Administrator.
6. Tambahkan profil pendidik beserta emailnya di aplikasi. Pendidik lain mendaftar memakai email yang sama dan kata sandi pilihannya, lalu tekan "Minta akses"; Administrator memilihkan peran di Pengaturan.

## Uji lokal
```
npx serve .
```
Lalu buka alamat yang ditampilkan (jangan membuka index.html langsung dari folder).
