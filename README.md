# Masjid Al Lathiif

Situs statis tanpa proses build. Data disimpan di Supabase.

- `public/index.html`: situs publik (jadwal, pendaftaran, donasi, itikaf, qurban, laporan)
- `public/admin.html`: web admin untuk pengurus, menu mengikuti peran

## Menjalankan di komputer

```bash
python3 -m http.server 8000 --directory public
```

Halaman lokal memakai database asli, jadi form yang dikirim akan benar-benar tersimpan.

## Database

Proyek Supabase `masjid-al-lathiif`. Riwayat migrasinya tersimpan di Supabase dan belum disalin ke repo ini;
ambil dengan `supabase migration fetch`. Hak akses dijaga di database lewat RLS dan tabel `admins`,
bukan di halaman admin.

Akun admin pertama: buat pengguna di Supabase (Authentication, Users, Add user), lalu daftarkan
sekali lewat SQL Editor:

```sql
insert into public.admins (user_id, nama, peran)
select id, 'Nama Anda', 'super' from auth.users where email = 'email-anda';
```

Pengurus berikutnya ditambahkan dari menu Pengurus di web admin.

## Yang harus tetap sama

Nama di `ACTS` pada `index.html` dan `admin.html` harus sama persis, karena tombol tampil/sembunyi
kegiatan memakai nama itu.
