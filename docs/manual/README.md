# Manual Pengguna — Laporan Harian Tenaga Ahli

Panduan memakai aplikasi, dipisah menurut jenis user. Semua tangkapan layar memakai data contoh (bukan data asli).

## Pilih panduan sesuai peran Anda

| Peran | Untuk siapa | Panduan |
| --- | --- | --- |
| **Tenaga ahli** | Mengisi laporan harian, melihat riwayat, mengunduh laporan bulanan | [01 — Tenaga Ahli](01-tenaga-ahli.md) |
| **Supervisi** | Memantau kegiatan tenaga ahli yang Anda awasi | [02 — Supervisi](02-supervisi.md) |
| **Atasan** | Memantau kegiatan tim di bawah Anda (langsung maupun lewat supervisi) | [03 — Atasan](03-atasan.md) |
| **Admin** | Mengelola user, project, dan kalender libur; melihat Dashboard tim semua tenaga ahli | [04 — Admin](04-admin.md) |

Satu akun bisa memegang lebih dari satu peran (misalnya supervisi sekaligus tenaga ahli). Menu dan fitur dari semua peran itu akan muncul bersama. Fitur harian (Beranda, Input Harian, Riwayat, Laporan) tersedia untuk **semua** peran dan dijelaskan di panduan Tenaga Ahli.

## Cara masuk

1. Buka alamat aplikasi dari admin Anda.
2. Isi **email** dan **password**, lalu klik **Masuk**.

![Halaman login](img/01-login.png)

Kalau email atau password salah, muncul pesan kesalahan dan Anda tetap di halaman login. Terlalu banyak percobaan gagal berturut-turut akan ditahan sementara, jadi tunggu beberapa menit sebelum mencoba lagi.

![Login gagal](img/02-login-salah.png)

Lupa password? Minta admin mengatur ulang lewat menu **Kelola user**. Belum ada fitur lupa password mandiri.

## Mengenal tata letak

Tata letak sama untuk semua peran. Yang berbeda hanya menu yang tampil.

![Tata letak aplikasi](img/04-input-harian.png)

| Area | Fungsi |
| --- | --- |
| **Sidebar kiri** | Menu utama: Beranda, Input harian, Riwayat, Laporan. Supervisi, atasan, dan admin juga melihat **Dashboard tim**. Admin melihat grup **Administrasi**. Di bawahnya ada daftar **Project** Anda dan menu akun. |
| **Sidebar kanan** (layar lebar) | Tombol **ganti tema**, **kalender** bulan berjalan (klik tanggal untuk membuka Input Harian tanggal itu), dan **daftar libur**. |
| **Breadcrumb** (atas) | Menunjukkan halaman yang sedang dibuka. |

Di layar kecil (ponsel), sidebar kanan disembunyikan. Pilih tanggal lewat tombol **Tanggal laporan** di halaman Input Harian, dan buka menu lewat ikon sidebar di pojok kiri atas. Lihat bagian [Memakai di ponsel](01-tenaga-ahli.md#memakai-di-ponsel).

## Peta fitur

Daftar lengkap fitur yang ada saat ini dan di panduan mana penjelasannya.

| Fitur | Peran yang memakai | Penjelasan |
| --- | --- | --- |
| Login dan keluar | Semua | README ini, [Menu akun](01-tenaga-ahli.md#menu-akun-tema-dan-ruang-kerja) |
| Tema terang/gelap | Semua | [Menu akun](01-tenaga-ahli.md#menu-akun-tema-dan-ruang-kerja) |
| Pengalih ruang kerja (Ruang kerja saya / Administrasi) | Semua (Administrasi hanya admin) | [Menu akun](01-tenaga-ahli.md#menu-akun-tema-dan-ruang-kerja), [Admin](04-admin.md) |
| Daftar project dan anggota di sidebar | Semua | [Sidebar project](01-tenaga-ahli.md#daftar-project-di-sidebar) |
| Kalender dan daftar libur (lihat) | Semua | [Kalender dan libur](01-tenaga-ahli.md#kalender-dan-daftar-libur) |
| Beranda (rencana hari ini, centang checklist) | Semua | [Beranda](01-tenaga-ahli.md#beranda) |
| Pilih tanggal laporan | Semua | [Memilih tanggal laporan](01-tenaga-ahli.md#memilih-tanggal-laporan) |
| Realisasi dari rencana kemarin | Semua | [Realisasi](01-tenaga-ahli.md#mengisi-realisasi) |
| Editor catatan (tebal, miring, bullet, checklist, pratinjau) | Semua | [Editor catatan](01-tenaga-ahli.md#editor-catatan) |
| Kerjaan di luar rencana (task terbuka, task baru, project "Lainnya") | Semua | [Kerjaan di luar rencana](01-tenaga-ahli.md#kerjaan-di-luar-rencana) |
| Impor commit GitLab | Semua | [Impor commit GitLab](01-tenaga-ahli.md#impor-commit-gitlab) |
| Rencana hari ini | Semua | [Rencana](01-tenaga-ahli.md#mengisi-rencana) |
| Izin, cuti, sakit | Semua | [Izin](01-tenaga-ahli.md#izin-cuti-dan-sakit) |
| Menutup task | Semua | [Menutup task](01-tenaga-ahli.md#menutup-task) |
| Kendala (tambah, selesaikan, hapus) | Semua | [Kendala](01-tenaga-ahli.md#kendala) |
| Lampiran gambar (pilih, tempel, seret) | Semua | [Lampiran](01-tenaga-ahli.md#lampiran-gambar) |
| Menyimpan, konfirmasi, peringatan perubahan | Semua | [Menyimpan](01-tenaga-ahli.md#menyimpan) |
| Riwayat (heatmap, daftar, detail, edit) | Semua | [Riwayat](01-tenaga-ahli.md#riwayat) |
| Laporan bulanan (pratinjau, timesheet, saran, template, unduh Word) | Semua | [Laporan](01-tenaga-ahli.md#laporan-bulanan) |
| Laporan tim (unduh laporan yang sudah dikirim) | Supervisi, atasan, admin | [01 — Tenaga ahli](01-tenaga-ahli.md#kirim-laporan) |
| Dashboard tim (filter, task nyangkut, kegiatan tim) | Supervisi, atasan, admin (semua tenaga ahli) | [Supervisi](02-supervisi.md), [Atasan](03-atasan.md), [Admin](04-admin.md#dashboard-tim) |
| Riwayat bawahan (hanya baca) | Supervisi, atasan | [Supervisi](02-supervisi.md#riwayat-bawahan), [Atasan](03-atasan.md#riwayat-bawahan) |
| Kelola user | Admin | [Admin](04-admin.md#kelola-user) |
| Kelola project (tambah, ubah, anggota, konfirmasi dan gabung usulan) | Admin | [Admin](04-admin.md#kelola-project) |
| Kelola libur (tambah, hapus) | Admin | [Admin](04-admin.md#kelola-libur) |

## Istilah penting

| Istilah | Arti |
| --- | --- |
| **Realisasi** | Apa yang benar-benar Anda kerjakan pada **hari kerja sebelumnya**. |
| **Rencana** | Apa yang akan Anda kerjakan pada **tanggal laporan** (biasanya hari ini). |
| **Tanggal laporan** | Tanggal yang sedang Anda isi. Realisasi yang Anda tulis selalu untuk hari kerja sebelum tanggal ini. |
| **Hari kerja** | Senin sampai Jumat, di luar tanggal libur yang dicatat admin. |
| **Task** | Satu pekerjaan di dalam sebuah project. Bisa dipakai berulang di banyak hari sampai ditutup. |
| **Kendala** | Hambatan yang menempel pada satu realisasi. |
| **Task nyangkut** | Task terbuka yang tidak punya realisasi selama 5 hari kerja atau lebih. |

## Catatan

- Zona waktu yang dipakai adalah Asia/Jakarta.
- Panduan ini menggambarkan aplikasi per 3 Desember 2026. Bukti pengujian fitur ada di [`../bukti-pengujian.md`](../bukti-pengujian.md).
