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

Pengurus berikutnya dibuatkan akun dari menu Pengurus di web admin, lewat Edge Function `akun-pengurus` (`supabase/functions/`). Fungsi itu dipasang dengan `verify_jwt` mati karena memeriksa sendiri token dan peran pemanggilnya.

## Jadwal pekanan

Jadwal di situs publik dibaca dari tabel `jadwal_pekanan`, diatur di web admin menu Jadwal pekanan.
Kolom `pekan`: kosong = setiap pekan, `1,3` = pekan ke-1 dan ke-3, `H1` = pekan ke-1 bulan Hijriah.
Tabel `activity_publish` sudah tidak dipakai.

## Ramadan

Halaman Ramadhan dibaca dari `ramadan_pengaturan` (tanggal 1 Ramadan), `ramadan_program`, dan `ramadan_jadwal`.
Kolom `vendor`, `catatan`, dan `keterangan` tidak diberi izin baca ke publik, jadi situs harus menyebut
nama kolomnya satu per satu; `select('*')` akan ditolak.
Baris masuk bagian Tarawih atau Iftar dan sahur berdasarkan kata itu di nama programnya.

## Qurban

Harga dan pilihan hewan dibaca dari `qurban_pilihan`, diatur di web admin menu Qurban.
Pilihan yang namanya memuat kata "patungan" dihitung ke kelompok sapi patungan.
Jumlah pendaftar berasal dari fungsi `jumlah_qurban()`, yang hanya mengembalikan angka per pilihan; pendaftaran berstatus ditolak tidak dihitung.

## Kalkulator zakat

Parameter dibaca dari `zakat_parameter` (satu baris), diatur ketua atau bendahara di menu Keuangan ZISWAF. Tarif 2,5% tetap di kode situs.

## Reservasi itikaf

Syarat dan buka/tutup reservasi ada di `itikaf_pengaturan` (satu baris), diatur di menu Ramadan. Form publik memanggil `daftar_itikaf()`: tanpa kuota, langsung terkonfirmasi. Jemaah mendapat kode QR berisi nomor reservasi, dan panitia memindainya di menu Check-in itikaf (`checkin_itikaf()`, satu kali untuk seluruh reservasi). Pustakanya `qrcode-generator` (MIT) dan `jsQR` (Apache-2.0), disimpan di `public/`. Yang disimpan nomor malamnya (21-30), tanggalnya dihitung dari 1 Ramadan. Pemateri dan imam tiap malam dibaca dari `ramadan_jadwal`. Data peserta di `registrations.detail` tidak disalin ke `audit`.

QRIS donasi (`qris_donasi`, bucket `qris`) mengikuti aturan rekening: baru tampil setelah disahkan ketua, dan setiap perubahan membatalkan pengesahan.

`public/wilayah.json` diolah dari [idn-area-data](https://github.com/fityannugroho/idn-area-data) 4.0.1, lisensi Open Database License (ODbL).

## Rekening donasi

Rekening ada di `rekening_donasi`, diisi ketua atau bendahara di menu Keuangan ZISWAF. Trigger `private.jaga_rekening()` memastikan rekening baru tidak langsung tampil, hanya ketua atau super yang mengesahkan, dan perubahan isi membatalkan pengesahan.

Nomor WhatsApp bendahara untuk bukti transfer ada di `kontak_bendahara` (satu baris, format 62...), dan hanya terbaca publik kalau `tampil` aktif.

## Kampanye donasi

Kampanye ada di `kampanye_donasi`, dibaca situs lewat `kampanye_publik()`. Transaksi ditautkan dengan `transactions.kampanye_id`; foreign key (kampanye_id, pos) mencegah dana satu pos masuk ke kampanye berpos lain. Yang dihitung terkumpul hanya transaksi berstatus posted.

## Kepengurusan

Susunan ada di `struktur`, diatur di menu Data masjid, dan dibaca situs lewat `struktur_publik()`. Nama pejabat hanya dikirim ke publik kalau `izin_nama` aktif. `posisi` menentukan letak di bagan; `induk` hanya dipakai bagan untuk posisi pelaksana.

## Bidang

Daftar bidang di halaman Profile dibaca dari tabel `bidang`, diatur di menu Data masjid.

## Visi dan misi

Visi ada di `visi_misi` (satu baris) dan misi di `misi`, diatur di menu Data masjid. Hanya ketua yang bisa mengisi `disahkan`; perubahan isi oleh peran lain mengembalikannya ke draf lewat trigger.

## Laporan keuangan

Angka 2024 sampai November 2026 ada di `public/laporan-arsip.json`, disalin dari LPJ 2023-2026 dan tidak diubah lagi. Sesudah itu laporan dihitung dari transaksi berstatus posted lewat `laporan_keuangan()`, yang hanya mengeluarkan total per bulan dan kategori. `pos_keuangan.saldo_awal` dan `tutup_buku` memuat saldo penutup LPJ; transaksi bertanggal sampai `tutup_buku` ditolak supaya tidak terhitung dua kali. Rekap ZIS Ramadhan ada di `zis_ramadan`.

## Pengeluaran bendahara

Menu Pengeluaran bendahara menulis ke `transactions` dengan `arah='out'` ditambah `penerima`, `metode`, `no_nota`, dan `bukti`. Isinya tidak bisa diubah sesudah disimpan, kecuali tautan nota selama masih draft. Kolom itu tidak keluar lewat laporan publik.

## Laporan mingguan

Menu Laporan mingguan menyimpan salinan tetap ke `laporan_mingguan` lewat `kirim_laporan_mingguan()` (bendahara) dan membuat PDF di browser dengan `public/jspdf-4.2.1.umd.min.js` (jsPDF, lisensi MIT). Periode bawaannya Jumat sampai Kamis. Idarah membacanya dengan peran sekretariat. PDF diunggah ke bucket publik `laporan-mingguan` di folder `token` yang acak, jadi siapa pun yang punya tautannya bisa membuka; mencabut tautan menghapus berkas dan mengganti token.

## Kas kecil

`kas_kecil` mencatat uang muka tim operasional, `kas_kecil_mutasi` penyerahan dan pengembaliannya, `nota_kas_kecil` foto nota (bucket privat `nota-kas`). Semua ditulis lewat fungsi. Uang muka bukan pengeluaran: `terima_nota_kas()` membuat transaksi keluar berstatus verified, dan keputusan ketua atas transaksi itu mengubah status notanya. Peran `operasional` hanya melihat kas atas namanya sendiri.

## Sedekah barang dan jasa

Di form donasi, kategori Sedekah punya enam bentuk. Uang memakai `donasi()` seperti kategori lain; makanan berat (porsi), makanan ringan (pcs/kg), minuman, jasa, dan lain-lain disimpan di `sedekah_barang` lewat `kirim_sedekah()` dan tidak masuk pembukuan. Panitia mengelolanya di menu Sedekah barang & jasa.

## Google

Judul, deskripsi, data terstruktur, dan alamat resmi ada di `<head>` `public/index.html`, ditambah `robots.txt` dan `sitemap.xml`. Kalau domain berubah, ganti alamat `masjid-al-lathiif.vercel.app` di ketiganya. Halaman memakai tautan `#`, jadi Google hanya mengindeks satu halaman.
