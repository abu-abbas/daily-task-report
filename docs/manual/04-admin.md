# Panduan Admin

Admin mengelola akun, project, dan kalender libur. Admin juga bisa memakai fitur harian (Beranda, Input harian, Riwayat, Laporan) seperti peran lain: lihat [Panduan Tenaga Ahli](01-tenaga-ahli.md).

## Pindah ke ruang kerja Administrasi

Klik menu akun di kiri bawah, lalu pilih **Administrasi**. Untuk kembali, pilih **Ruang kerja saya**. Grup **Administrasi** di sidebar berisi **Kelola user**, **Kelola project**, dan **Kelola libur**.

![Pengalih ruang kerja](img/45-admin-pengalih-ruang-kerja.png)

## Dashboard tim

Admin juga punya menu **Dashboard tim**. Cakupannya **semua tenaga ahli** (dirinya sendiri tidak ikut). Filter, task nyangkut, dan kegiatan tim bekerja sama seperti di [Panduan Supervisi](02-supervisi.md#dashboard-tim).

> Admin **tidak** otomatis bisa membaca Riwayat orang lain (ADR-0034); itu hanya untuk atasan dan supervisi.

## Kelola user

Menu **Administrasi → Kelola user** menampilkan semua akun beserta peran, atasan, dan supervisinya.

![Daftar user](img/46-admin-kelola-user.png)

### Menambah user

1. Klik **Tambah user**.
2. Isi **Nama**, **Email**, dan **Password** (minimal 8 karakter).
3. Centang satu atau lebih **Peran**: Tenaga ahli, Supervisi, Atasan, Admin.
4. Pilih **Atasan** dan **Supervisi** bila perlu (boleh **Tidak ada**).
5. Klik **Simpan**, lalu **Ya, simpan** pada dialog konfirmasi.

![Form tambah user](img/47-admin-tambah-user.png)

![Memilih supervisi](img/47b-admin-pilih-supervisi.png)

![Konfirmasi tambah user](img/48-admin-konfirmasi-user.png)

User baru langsung muncul di tabel.

![User bertambah](img/49-admin-user-bertambah.png)

Aturan pengisian:

- Pilihan **Atasan** hanya berisi user ber-peran Atasan. Pilihan **Supervisi** hanya berisi user ber-peran Supervisi. Anda tidak bisa memilih diri sendiri.
- Pemetaan inilah yang menentukan siapa melihat siapa di Dashboard tim: tenaga ahli diberi **Supervisi**; supervisi diberi **Atasan**. Lihat [Supervisi](02-supervisi.md) dan [Atasan](03-atasan.md).
- Satu akun boleh memegang beberapa peran.

### Mengubah user

Klik ikon pensil pada baris user. Form sama dengan tambah user. Kolom password berjudul **Reset password (opsional)**: kosongkan bila tidak ingin mengganti, atau isi minimal 8 karakter untuk mengatur ulang password user (cara satu-satunya bila user lupa password).

![Ubah user](img/50-admin-ubah-user.png)

### Pesan yang mungkin muncul

| Pesan | Artinya |
| --- | --- |
| Nama wajib diisi. | Nama kosong. |
| Email tidak valid. | Format email salah. |
| Password minimal 8 karakter. | Password terlalu pendek. |
| Pilih minimal satu peran. | Belum ada peran dicentang. |
| (di bawah kolom email) email sudah dipakai | Email itu sudah terdaftar di akun lain. |

> Belum ada fitur **menghapus** atau **menonaktifkan** user.

## Kelola project

Menu **Administrasi → Kelola project** mengatur daftar project yang bisa dipilih tenaga ahli.

![Daftar project](img/51-admin-kelola-project.png)

### Menambah project

Klik **Tambah project**, isi **Nama**, lalu simpan dan konfirmasi. Project baru otomatis aktif.

![Tambah project](img/52-admin-tambah-project.png)

### Mengubah nama dan status aktif

Klik ikon pensil (**Ubah project**) pada baris project, ganti nama atau matikan **Aktif**. Project nonaktif tidak muncul di pilihan saat tenaga ahli menambah task, tetapi data lamanya tetap tersimpan.

![Ubah project](img/54-admin-ubah-project.png)

### Mengatur anggota

Klik ikon orang (**Kelola anggota**) pada baris project. Di dialog itu Anda bisa **menambah** user sebagai anggota dan **mengeluarkan** anggota. Tenaga ahli hanya melihat project tempat ia menjadi anggota.

![Anggota project](img/53-admin-anggota-project.png)

![Anggota bertambah](img/53b-admin-anggota-bertambah.png)

### Usulan project dari tenaga ahli ("Lainnya")

Saat tenaga ahli menulis project baru lewat pilihan **Lainnya**, project itu masuk ke daftar sebagai **usulan** (belum direkonsiliasi). Baris usulan diberi lencana **Usulan "Lainnya"**. Admin punya dua pilihan:

| Aksi | Ikon | Hasil |
| --- | --- | --- |
| **Konfirmasi jadi project resmi** | Centang | Usulan dijadikan project resmi apa adanya. |
| **Gabungkan ke project lain** | Gabung | Task dan anggota usulan dipindah ke project resmi yang Anda pilih, lalu usulan dihapus. Dipakai bila usulan sebenarnya duplikat project yang sudah ada. |

![Menggabung usulan](img/55-admin-gabung-usulan.png)

## Kelola libur

Menu **Administrasi → Kelola libur** mengatur tanggal libur. Daftar libur muncul di sidebar kanan semua user, dan hari libur **tidak dihitung hari kerja** (memengaruhi tanggal realisasi, task nyangkut, dan rekap laporan).

![Daftar libur](img/56-admin-daftar-libur.png)

### Menambah libur

1. Klik **Tambah libur**.
2. Isi **Nama** libur.
3. Pilih **tanggal mulai** dan **tanggal akhir** lewat kalender. Libur satu hari: mulai dan akhir sama. Tanggal akhir tidak boleh sebelum tanggal mulai.
4. Simpan, lalu konfirmasi.

![Memilih tanggal](img/57-admin-tambah-libur-kalender.png)

![Form libur terisi](img/57b-admin-tambah-libur.png)

![Konfirmasi libur](img/57c-admin-konfirmasi-libur.png)

### Menghapus libur

Arahkan kursor ke baris libur, klik ikon **tempat sampah**, lalu konfirmasi.

![Ikon hapus muncul saat hover](img/58a-admin-daftar-libur-hover.png)

![Konfirmasi hapus libur](img/58-admin-hapus-libur.png)

## Hal yang belum ada

- Hapus atau nonaktifkan user.
- Fitur lupa password mandiri (gunakan reset password lewat Kelola user).

## Laporan tim

Di halaman **Laporan** ada kartu **Laporan tim** untuk bulan yang dipilih: daftar tenaga ahli beserta status **Terkirim** atau **Belum dikirim**. Tombol **Unduh** muncul setelah tenaga ahli mengirim laporannya (hanya baca; memakai template milik tenaga ahli tersebut). Cakupan sama dengan Riwayat bawahan, untuk admin semua tenaga ahli.
