# Panduan Atasan

Atasan memantau kegiatan tim di bawahnya lewat **Dashboard tim**.

## Yang Anda dapatkan

| Menu | Fungsi | Panduan |
| --- | --- | --- |
| Beranda, Input harian, Riwayat, Laporan | Dipakai seperti tenaga ahli untuk catatan dan laporan Anda sendiri | [Panduan Tenaga Ahli](01-tenaga-ahli.md) |
| **Dashboard tim** | Memantau kegiatan dan task nyangkut tim di bawah Anda | Di bawah |

Login, tema, kalender, dan tata letak: lihat [README](README.md).

![Menu atasan dengan Dashboard tim](img/60-atasan-beranda-menu.png)

## Dashboard tim

Buka **Dashboard tim** dari sidebar kiri. Menu ini muncul untuk supervisi, atasan, dan admin.

![Dashboard tim (atasan)](img/61-dashboard-default.png)

### Siapa yang Anda lihat

Hierarkinya dua tingkat: **atasan → supervisi → tenaga ahli**. Anda melihat **tenaga ahli yang diawasi oleh supervisi yang menjadikan Anda atasannya**. Pemetaan diatur admin lewat kolom **Atasan** (pada supervisi) dan **Supervisi** (pada tenaga ahli) di menu **Kelola user**.

> Tenaga ahli yang **belum punya supervisi** tidak masuk ke dashboard Anda, walaupun Anda terdaftar sebagai atasannya. Kalau seseorang tidak muncul, minta admin memastikan ia punya supervisi dan supervisi itu berada di bawah Anda.

Diri Anda sendiri tidak ikut di dashboard. Catatan sendiri dibaca lewat **Riwayat**.

### Filter

Di bagian atas ada empat filter. Hasil diperbarui otomatis setiap filter berubah.

| Filter | Isi | Bawaan |
| --- | --- | --- |
| **Dari** | Tanggal awal rentang | 6 hari sebelum hari ini |
| **Sampai** | Tanggal akhir rentang | Hari ini |
| **Orang** | Satu tenaga ahli dalam cakupan Anda, atau **Semua orang** | Semua orang |
| **Project** | Project yang pernah dicatat tim Anda, atau **Semua project** | Semua project |

Aturan rentang:

- Rentang tanggal paling lama **62 hari**.
- Kalau **Dari** setelah **Sampai**, muncul pesan merah **Tanggal awal tidak boleh setelah tanggal akhir.** dan data tidak dimuat.

![Rentang tanggal tidak valid](img/64-dashboard-rentang-salah.png)

### Task nyangkut

Kartu **Task nyangkut** menampilkan task yang macet: **task terbuka tanpa realisasi selama 5 hari kerja atau lebih**.

![Task nyangkut](img/62-dashboard-nyangkut.png)

Tiap baris memuat nama task, project, jumlah **hari kerja** tanpa realisasi, dan tanggal **realisasi terakhir**. Cara hitungnya:

- Acuan adalah **realisasi terakhir** pada task itu, dari **siapa pun** (bukan hanya satu orang). Kalau task belum pernah direalisasi, acuannya tanggal task dibuat.
- Yang dihitung hanya **hari kerja** (Senin sampai Jumat di luar libur).
- **Rencana baru tidak mereset** hitungan. Hanya realisasi yang mereset.
- Task yang sudah **ditutup** tidak masuk daftar.

Kalau tidak ada yang macet, kartu menulis **Tidak ada task yang nyangkut.**

### Kegiatan tim

Kartu **Kegiatan tim** memuat rencana dan realisasi pada rentang terpilih, **dikelompokkan per tanggal** (terbaru di atas), lalu per orang. Tiap baris menampilkan lencana **Rencana** atau **Realisasi**, nama task, project, dan catatannya. Catatan checklist tampil sebagai daftar.

![Kegiatan tim difilter per orang](img/63-dashboard-filter-orang.png)

- Kalau rentang tidak punya kegiatan: **Tidak ada kegiatan pada rentang ini.**
- Dashboard menampilkan paling banyak **500 baris** kegiatan. Persempit rentang atau filter kalau datanya banyak.

### Di ponsel

Filter tersusun ke bawah dan kartu mengikuti lebar layar.

![Dashboard di ponsel](img/65-dashboard-mobile.png)

### Pesan yang mungkin muncul

| Pesan | Artinya |
| --- | --- |
| Belum ada tenaga ahli di bawah Anda. | Belum ada tenaga ahli yang dipetakan ke Anda. Minta admin mengatur **Atasan** dan **Supervisi** di Kelola user. |
| Dashboard hanya untuk admin, atasan, atau supervisi. | Akun Anda tidak memegang salah satu peran itu (mis. tenaga ahli biasa). |
| Orang itu di luar cakupan tim Anda. | Filter mengarah ke orang yang bukan bawahan Anda. |
| Rentang tanggal maksimal 62 hari. | Persempit rentang tanggal. |

## Riwayat bawahan

Selain Dashboard tim, Anda bisa membaca **Riwayat** tenaga ahli di bawah Anda. Buka **Riwayat**, lalu pilih nama di pemilih pojok kanan atas (isinya **Riwayat saya** dan nama bawahan Anda). Heatmap, daftar realisasi, dan detail tanggal berganti ke orang itu.

![Riwayat bawahan](img/67-riwayat-bawahan.png)

- Tampilannya **hanya baca**: tidak ada tombol Edit laporan, tambah/selesaikan/hapus kendala, atau tambah/hapus lampiran. Lampiran bisa dibuka.
- Filter project disembunyikan saat melihat orang lain.
- Cakupannya sama dengan Dashboard tim, **kecuali admin**: admin tidak bisa membaca riwayat orang lain.

## Hal lain

- Kalau Anda juga tenaga ahli (peran ganda), isi laporan harian Anda sendiri seperti biasa. Panduan lengkapnya di [Panduan Tenaga Ahli](01-tenaga-ahli.md).
- Dashboard hanya **melihat**. Atasan tidak menyetujui atau mengubah laporan di aplikasi ini.
- Kalau Anda sekaligus supervisi, dashboard menggabungkan cakupan kedua peran itu.

## Laporan tim

Di halaman **Laporan** ada kartu **Laporan tim** untuk bulan yang dipilih: daftar tenaga ahli beserta status **Terkirim** atau **Belum dikirim**. Tombol **Unduh** muncul setelah tenaga ahli mengirim laporannya (hanya baca; memakai template milik tenaga ahli tersebut). Cakupan sama dengan Riwayat bawahan.
