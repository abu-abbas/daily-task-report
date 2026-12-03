# Panduan Tenaga Ahli

Panduan ini juga berlaku untuk **supervisi, atasan, dan admin** pada fitur harian (Beranda, Input Harian, Riwayat, Laporan), karena semua peran memakai fitur ini dengan cara yang sama.

**Daftar isi**

- [Alur kerja sehari-hari](#alur-kerja-sehari-hari)
- [Beranda](#beranda)
- [Input Harian](#input-harian): [tanggal](#memilih-tanggal-laporan) · [realisasi](#mengisi-realisasi) · [editor catatan](#editor-catatan) · [kerjaan di luar rencana](#kerjaan-di-luar-rencana) · [impor GitLab](#impor-commit-gitlab) · [rencana](#mengisi-rencana) · [izin](#izin-cuti-dan-sakit) · [menutup task](#menutup-task) · [kendala](#kendala) · [lampiran](#lampiran-gambar) · [menyimpan](#menyimpan)
- [Riwayat](#riwayat)
- [Laporan bulanan](#laporan-bulanan)
- [Menu akun, tema, dan ruang kerja](#menu-akun-tema-dan-ruang-kerja)
- [Daftar project di sidebar](#daftar-project-di-sidebar)
- [Kalender dan daftar libur](#kalender-dan-daftar-libur)
- [Memakai di ponsel](#memakai-di-ponsel)
- [Pesan yang sering muncul](#pesan-yang-sering-muncul)

## Alur kerja sehari-hari

1. Buka **Input harian**.
2. Di kartu **Realisasi**, centang pekerjaan kemarin yang sudah dikerjakan dan tulis catatan hasilnya.
3. Tambahkan **kerjaan di luar rencana** kalau ada (bisa dengan impor commit GitLab).
4. Di kartu **Rencana**, tulis apa yang akan dikerjakan hari ini, atau tandai **Izin** kalau tidak masuk.
5. Klik **Simpan**, lalu konfirmasi.
6. Kalau perlu, tambahkan **kendala** dan **lampiran gambar** pada realisasi yang sudah tersimpan.
7. Akhir bulan: buka **Laporan**, cek datanya, lalu unduh Word.

---

## Beranda

Beranda menampilkan **rencana hari ini** dan hanya untuk dibaca. Untuk menambah atau mengubah isi, klik **Buka Input Harian**.

![Beranda tanpa rencana](img/03-beranda-kosong.png)

Kalau sudah ada rencana, rencana tampil dikelompokkan per project. Jika catatan rencana berupa checklist, **kotaknya bisa dicentang langsung dari Beranda**. Centang tersimpan otomatis tanpa perlu menekan tombol lain.

![Beranda dengan rencana](img/20-beranda-rencana.png)

Kalau hari ini Anda sudah menandai izin, Beranda menampilkan kartu jenis izin (Cuti, Sakit, atau Izin) beserta alasannya.

![Beranda saat izin](img/43-beranda-izin.png)

---

## Input Harian

Halaman utama untuk mengisi laporan. Ada dua kartu:

- **Realisasi** (kiri): pekerjaan pada **hari kerja sebelumnya**.
- **Rencana** (kanan): pekerjaan pada **tanggal laporan** yang dipilih.

Tanggal masing-masing kartu tertulis di bawah judulnya.

![Halaman Input Harian](img/04-input-harian.png)

### Memilih tanggal laporan

Secara bawaan tanggal laporan adalah hari ini. Untuk mengisi tanggal lain:

- **Layar lebar:** klik tanggal di **kalender sidebar kanan**.
- **Ponsel:** klik tombol **Tanggal laporan** di atas kartu.

![Memilih tanggal lewat kalender sidebar](img/21-pilih-tanggal-kalender.png)

Aturan tanggal:

- Hanya tanggal **dalam bulan berjalan, sampai hari ini**. Tanggal lain tidak bisa dipilih.
- Mengganti tanggal membuang draft yang belum disimpan (kerjaan tambahan dan rencana yang baru Anda susun).
- Tanggal ikut tercatat di alamat halaman (`/input?tanggal=...`), jadi bisa disimpan sebagai bookmark.
- Realisasi selalu untuk **hari kerja sebelum** tanggal laporan. Contoh: memilih Kamis 3 Desember berarti mengisi realisasi **Rabu 2 Desember**. Kalau tanggal laporan jatuh di hari Senin, realisasinya untuk Jumat sebelumnya.
- Di awal bulan: pada hari kerja pertama bulan baru, Anda masih boleh mengisi realisasi hari kerja terakhir bulan lalu, **hanya kalau tanggal laporan yang dipilih adalah hari ini**. Memilih tanggal awal bulan di hari-hari berikutnya tidak membukanya lagi.

### Mengisi realisasi

Kartu **Realisasi** berisi pekerjaan yang Anda **rencanakan** pada hari kerja sebelumnya, sebagai daftar centang.

1. **Centang** pekerjaan yang sudah dikerjakan.
2. Kolom **catatan hasil** muncul. Catatan wajib diisi. Kalau rencananya punya catatan, catatan itu terisi otomatis dan tinggal Anda lengkapi.
3. Klik **Simpan** (lihat [Menyimpan](#menyimpan)).

![Realisasi dicentang dengan catatan](img/04b-input-realisasi-dicentang.png)

- Pekerjaan yang tidak dicentang dianggap belum dikerjakan dan tidak ikut disimpan sebagai realisasi.
- Task yang sudah ditutup ditandai lencana **Ditutup**. Tag task (misalnya `fix`, `feat`) tampil sebagai lencana kecil.
- Kalau hari kerja sebelumnya tidak punya rencana tercatat, kartu menampilkan keterangan dan tombol **Tambah kerjaan kemarin (manual)**.

![Realisasi saat tidak ada rencana kemarin](img/21-pilih-tanggal-kalender.png)

### Editor catatan

Semua kolom catatan memakai editor sederhana.

![Editor catatan dalam mode tulis](img/05-editor-catatan.png)

| Tombol | Fungsi | Cara tulis manual |
| --- | --- | --- |
| **B** | Tebal | `*tebal*` |
| *I* | Miring | `_miring_` |
| Bullet | Daftar poin | awali baris dengan `- ` |
| Checklist | Daftar centang | awali baris dengan `- [ ] ` |
| Ikon mata (kanan) | Pindah antara **mode tulis** dan **pratinjau** | , |

Tips: catatan rencana berbentuk checklist berguna, karena di Beranda Anda bisa mencentang langsung, dan keesokan harinya isinya terbawa ke catatan realisasi.

### Kerjaan di luar rencana

Untuk pekerjaan yang tidak ada di rencana kemarin, pakai bagian **Kerjaan diluar rencana** di bawah kartu Realisasi.

1. Klik **Tambah kerjaan**.
2. Pilih **project**.
3. Pilih salah satu mode:
   - **Task terbuka**: pilih task yang sudah ada di project itu.
   - **Task baru**: isi **deskripsi** task baru dan **tag** (opsional).
4. Isi **catatan hasil** (wajib).
5. Klik **Simpan** di dialog. Item masuk ke daftar draft.
6. Klik **Simpan** di halaman utama untuk benar-benar menyimpan.

![Memilih task terbuka](img/06-tambah-kerjaan-task-terbuka.png)

![Membuat task baru](img/07-tambah-kerjaan-task-baru.png)

**Project belum ada di daftar?** Pilih **Lainnya…**, lalu ketik nama project baru. Project itu baru dibuat saat Anda menyimpan, lalu menunggu admin untuk **dikonfirmasi** atau **digabung** ke project resmi. Anda otomatis menjadi anggotanya, sehingga bisa langsung dipakai.

![Project Lainnya](img/08-tambah-kerjaan-lainnya.png)

Draft yang belum disimpan bisa dihapus dengan tombol **Hapus** di barisnya.

![Draft sebelum disimpan](img/10-draft-sebelum-simpan.png)

> Anda hanya bisa memilih project yang Anda ikuti sebagai anggota aktif. Kalau project belum tampil, minta admin menambahkan Anda.

### Impor commit GitLab

Fitur ini mengubah commit GitLab Anda menjadi draft kerjaan di luar rencana. Judul commit jadi deskripsi, isi commit jadi catatan, dan jenis commit (`fix`, `feat`, dst.) jadi tag.

**Pertama kali (menyambungkan akun):**

1. Buat **Personal Access Token** di GitLab dengan scope **`read_api`** (GitLab → Preferences → Access Tokens).
2. Di Input Harian klik **Impor dari GitLab**.
3. Tempel token di kolom yang tersedia, lalu klik **Sambungkan**. Token diperiksa ke GitLab dulu. Kalau valid, nama pengguna GitLab Anda tampil.

![Dialog impor GitLab sebelum tersambung](img/19-impor-gitlab.png)

**Mengimpor commit:**

1. Pilih **repo GitLab** (bisa dicari lewat kolom **Cari repo...**).
2. Pilih **project tujuan** di aplikasi ini (atau **Lainnya…** untuk project baru).
3. Daftar commit milik email akun Anda pada tanggal realisasi tampil. Commit yang sudah pernah diimpor ditandai **Sudah diimpor** dan tidak bisa dipilih lagi.
4. Centang commit, lengkapi catatan hasil.
5. Klik **Impor N commit**. Hasilnya masuk ke draft. Klik **Simpan** di halaman utama untuk menyimpan.

Untuk mengganti token, klik **Ganti token**. Task hasil impor otomatis berstatus **selesai** karena commit adalah pekerjaan yang sudah jadi.

### Mengisi rencana

Kartu **Rencana** berisi apa yang akan dikerjakan pada tanggal laporan.

1. Klik **Tambah rencana**.
2. Pilih project, lalu task terbuka atau **Task baru** seperti pada kerjaan tambahan. Catatan bersifat opsional.
3. Klik **Simpan** di dialog, lalu **Simpan** di halaman utama.

![Dialog tambah rencana](img/09-tambah-rencana.png)

Rencana yang sudah tersimpan tampil di kartu dan **otomatis menjadi daftar centang realisasi** pada hari kerja berikutnya.

### Izin, cuti, dan sakit

Kalau tidak masuk, centang **Izin/ tidak masuk** di kartu Rencana.

1. Pilih jenis: **Cuti**, **Sakit**, atau **Izin**.
2. Isi **alasan** (opsional).
3. Klik **Simpan**.

![Form izin](img/17-izin.png)

Hal yang perlu diketahui:

- Realisasi hari kerja sebelumnya **tetap bisa diisi** walau Anda izin hari ini.
- Menyimpan izin **menghapus rencana** yang sudah tersimpan di tanggal itu. Dialog konfirmasi akan memberi peringatan merah dengan jumlahnya.
- Untuk membatalkan izin, hilangkan centangnya, lalu klik **Simpan**.
- Tanggal yang sudah tercatat izin tidak bisa diisi realisasi (muncul pesan kesalahan).
- Saat izin, kartu Rencana berganti judul menjadi **Izin**.

![Input Harian saat izin](img/44-input-harian-izin.png)

### Menutup task

Task yang sudah benar-benar selesai bisa ditutup supaya tidak muncul lagi sebagai pilihan.

1. Pada kerjaan tambahan atau rencana yang sudah tersimpan, klik ikon **centang bulat** (**Tandai selesai**).
2. Isi **deskripsi penutupan** (opsional).
3. Klik **Ya, tutup task**.

![Dialog tutup task](img/16-tandai-selesai.png)

- Anggota aktif project mana pun boleh menutup task.
- Rencana yang belum direalisasi diubah otomatis menjadi realisasi saat task ditutup (bukan dihapus).
- Task yang sudah ditutup **tidak bisa dibuka lagi**, dan lencana **Ditutup** tampil di sampingnya.

### Kendala

Kendala adalah hambatan pada satu realisasi. Kendala hanya bisa ditambahkan ke realisasi yang **sudah tersimpan**, jadi simpan dulu baru tambahkan.

![Tombol tambah kendala setelah simpan](img/12-setelah-simpan.png)

1. Klik **+ Tambah kendala** pada realisasi yang sudah tersimpan.
2. Tulis kendalanya, lalu simpan.

![Menambah kendala](img/13-tambah-kendala.png)

Kendala berstatus **Kendala** (merah) sampai diselesaikan. Tiap kendala punya dua aksi:

- Ikon **centang** (Tandai selesai): status berubah menjadi **Selesai**. Satu arah, tidak bisa dibuka lagi.
- Ikon **tempat sampah**: menghapus kendala.

![Kendala aktif](img/14-kendala-tersimpan.png)

![Kendala yang sudah diselesaikan](img/14b-kendala-diselesaikan.png)

Kendala bisa diselesaikan atau dihapus **kapan saja**, termasuk untuk laporan bulan-bulan sebelumnya lewat Riwayat.

### Lampiran gambar

Lampirkan bukti kerja berupa gambar pada realisasi yang sudah tersimpan.

| Aturan | Nilai |
| --- | --- |
| Jenis file | JPG dan PNG saja |
| Jumlah | Maksimal 5 per pekerjaan |
| Ukuran | Maksimal 5 MB per file |

Tiga cara menambahkan:

1. **Tombol Lampiran**: klik, lalu pilih satu atau beberapa file.
2. **Tempel (paste)**: klik area lampiran supaya aktif, lalu tekan **Ctrl+V** (Cmd+V di Mac) untuk menempel screenshot dari clipboard.
3. **Seret dan lepas (drag and drop)**: seret file gambar ke area lampiran.

![Lampiran terunggah](img/15-lampiran.png)

- Klik gambar untuk membukanya di tab baru. Tombol **×** di pojok gambar menghapus lampiran.
- Isi file dicek, bukan hanya namanya. File yang bukan gambar asli ditolak walau namanya `.jpg`.
- Lampiran bisa ditambah atau dihapus kapan saja, termasuk dari Riwayat.

### Menyimpan

Klik **Simpan** di pojok kanan atas. Dialog konfirmasi merangkum isinya:

- jumlah realisasi yang dicentang,
- jumlah kerjaan di luar rencana baru,
- jumlah rencana baru,
- apakah status izin ikut disimpan.

![Dialog konfirmasi simpan](img/11-konfirmasi-simpan.png)

Klik **Ya, simpan**. Penyimpanan bersifat **semua atau tidak sama sekali**: kalau ada satu bagian yang gagal, tidak ada yang tersimpan. Setelah berhasil Anda **tetap di halaman**, sehingga bisa langsung menambahkan kendala dan lampiran.

![Setelah menyimpan](img/12-setelah-simpan.png)

**Peringatan penghapusan.** Kalau Anda menghilangkan centang realisasi yang sudah tersimpan lalu menyimpan, realisasi itu **dihapus beserta kendala dan lampirannya**. Dialog konfirmasi memberi peringatan merah sebelum itu terjadi.

![Peringatan saat menghilangkan centang](img/18-peringatan-uncheck.png)

**Perubahan belum tersimpan.** Kalau Anda berpindah halaman atau menutup tab saat masih ada perubahan yang belum disimpan, browser meminta konfirmasi dulu supaya pekerjaan tidak hilang tanpa sengaja.

> Tombol **Simpan** aktif kalau ada sesuatu yang disimpan: realisasi yang dicentang, draft, perubahan izin, atau centang realisasi tersimpan yang dilepas (membatalkan realisasi).

---

## Riwayat

Riwayat menampilkan aktivitas realisasi Anda selama 12 bulan terakhir.

![Halaman Riwayat](img/25-riwayat.png)

**Heatmap aktivitas.** Tiap kotak adalah satu hari. Makin pekat warnanya, makin banyak realisasi pada hari itu. Arahkan kursor ke kotak untuk melihat jumlah dan tanggalnya. Kotak kuning berarti hari izin tanpa realisasi.

![Tooltip heatmap](img/27-riwayat-tooltip-heatmap.png)

**Memfilter.**

- **Filter project**: pilih project di pojok kanan atas untuk mempersempit heatmap dan daftar.
- **Klik kotak heatmap**: daftar di bawahnya hanya menampilkan realisasi tanggal itu. Klik kotak yang sama lagi atau tombol **Tampilkan semua** untuk membatalkan.

![Filter project](img/26-riwayat-filter-project.png)

![Project terpilih](img/26b-riwayat-project-terpilih.png)

![Daftar difilter ke satu tanggal](img/28-riwayat-filter-tanggal.png)

**Daftar Realisasi.** Dikelompokkan per bulan, tanggal, lalu project, terbaru di atas. Daftar memuat otomatis saat digulir ke bawah.

**Detail tanggal.** Klik satu blok tanggal untuk membuka detail: realisasi, rencana, kendala, dan lampiran hari itu. Kendala dan lampiran bisa ditambah atau diubah dari sini.

![Detail tanggal](img/29-riwayat-detail.png)

Untuk tanggal di **bulan berjalan**, ada tombol **Edit laporan ini** yang membuka Input Harian untuk tanggal tersebut.

![Detail dengan tombol edit](img/29c-riwayat-detail-edit.png)

> Hari izin, cuti, atau sakit yang tidak punya realisasi diberi warna **kuning** di heatmap, dan tooltip-nya menyebut jenisnya. Klik kotak itu untuk membuka detail izin.
>
> ![Hari izin di Riwayat](img/29b-riwayat-tanggal-izin.png)

---

## Laporan bulanan

Halaman **Laporan** untuk mengecek data sebulan penuh dan mengunduh laporan Word.

![Halaman Laporan sebelum ditampilkan](img/30-laporan-awal.png)

### Memilih bulan

Klik tombol bulan (misalnya **Desember 2026**). Daftar menampilkan tiga bulan terbaru. Untuk bulan lain, klik **Bulan lainnya…**, pilih tahun dengan panah, lalu pilih bulan.

![Pilihan bulan](img/31-laporan-pilih-bulan.png)

![Bulan lainnya](img/31b-laporan-bulan-lainnya.png)

Klik **Tampilkan** untuk memuat pratinjau.

### Hari kerja yang belum ada realisasi

Kalau ada hari kerja tanpa realisasi, kotak merah memberi tahu jumlah dan tanggalnya. Hari libur, hari izin, dan hari yang belum tiba tidak dihitung. Lengkapi dulu lewat Input Harian kalau memang perlu.

### Tab Daftar

Tabel semua realisasi bulan itu: **No, Tanggal, Aplikasi/Modul** (project), **Kegiatan, Catatan, Status** (Selesai atau Proses), dan **Lampiran** (jumlah gambar).

![Tab Daftar](img/32-laporan-daftar.png)

### Tab Timesheet

Grid kegiatan per tanggal dalam satu bulan, untuk melihat sebaran kerja sekilas.

![Tab Timesheet](img/33-laporan-timesheet.png)

### Kirim laporan

Setelah pratinjau dicek, tekan **Kirim laporan**. Sebelum dikirim, hanya Anda yang bisa melihat laporan bulan itu. Setelah dikirim, atasan, supervisi, dan admin bisa mengunduh versi yang terkirim. Di bawah judul halaman tertera status **Terkirim pada …**. Jika data berubah, tekan **Kirim ulang laporan**; versi lama diganti. Butuh template Word terlebih dahulu.

### Tab Detail Laporan

Berisi dua bagian yang melengkapi laporan.

**Template Word.** Laporan Word dibuat dengan mengisi otomatis **template milik Anda sendiri**.

1. Siapkan file `.docx` dengan tata letak yang Anda mau.
2. Tulis penanda berikut di tempat isian harus muncul:

   | Penanda | Diisi dengan |
   | --- | --- |
   | `{NAMA_TENAGA_AHLI}` | Nama Anda |
   | `{BULAN}` | Bulan laporan |
   | `{TA}` | Tahun laporan |
   | `{DATE_END}` | Tanggal akhir periode |
   | `{%TIMESHEET}` | Tabel timesheet |
   | `{%AKTIVITAS}` | Tabel aktivitas |
   | `{%LAMPIRAN_PEKERJAAN}` | Gambar lampiran |
   | `{%SARAN _REKOMENDASI}` | Saran dan rekomendasi |

   Penanda yang berawalan `%` harus berdiri sendiri di satu paragraf. Tulis persis seperti di tabel, termasuk spasi pada `{%SARAN _REKOMENDASI}`.
3. Klik **Unggah template (.docx)**. Gunakan **Ganti file** untuk memperbarui atau **Hapus** untuk membuangnya.

![Belum ada template](img/34-laporan-detail-belum-template.png)

**Saran dan Rekomendasi.** Tulis satu saran per baris, lalu klik **Simpan Saran**. Saran disimpan **per bulan**. Kalau dikosongkan, bagian saran tidak ditampilkan di laporan.

![Template dan saran tersimpan](img/36-laporan-template-dan-saran.png)

### Mengunduh

Tombol **Unduh laporan (Word)** di kanan atas aktif kalau pratinjau sudah ditampilkan **dan** template sudah diunggah. Kalau belum, tombol abu-abu dan tooltip memberi tahu langkah yang kurang. Tanda **!** merah di tab Detail Laporan juga menandakan template belum ada.

![Tombol unduh nonaktif](img/35-laporan-unduh-nonaktif.png)

Setelah siap, klik tombol itu. File bernama `laporan-<nama>-<tahun>-<bulan>.docx`.

![Tombol unduh aktif](img/37-laporan-unduh-aktif.png)

---

## Menu akun, tema, dan ruang kerja

**Menu akun.** Klik nama Anda di pojok kiri bawah. Menu menampilkan nama dan email, serta tombol **Keluar**.

![Menu akun](img/38-menu-pengguna.png)

**Pengalih ruang kerja.** Di kiri atas, **Ruang kerja saya** berisi menu harian. Admin juga melihat pilihan **Administrasi**.

![Pengalih ruang kerja](img/39-pengalih-ruang-kerja.png)

**Tema.** Klik ikon bulan/matahari di sidebar kanan untuk berpindah antara tema terang dan gelap.

![Tema gelap](img/42-tema-gelap.png)

---

## Daftar project di sidebar

Bagian **Project** di sidebar kiri memuat project yang Anda ikuti. Arahkan kursor ke sebuah project dan klik panah kecil untuk melihat **anggotanya**.

![Anggota project di sidebar](img/40-sidebar-project-anggota.png)

---

## Kalender dan daftar libur

Di sidebar kanan:

- **Kalender**: klik tanggal untuk membuka Input Harian tanggal itu (hanya bulan berjalan sampai hari ini).
- **Daftar libur**: dikelompokkan **Akan datang** dan **Sudah lewat**, lengkap dengan rentang tanggalnya. Libur ini dikelola admin dan dipakai untuk menghitung hari kerja.

![Daftar libur](img/41-daftar-libur.png)

---

## Memakai di ponsel

Aplikasi dirancang mobile-first. Di layar kecil:

- Sidebar kiri dibuka dengan ikon sidebar di pojok kiri atas.
- Tanggal laporan dipilih lewat tombol **Tanggal laporan** di Input Harian.
- Kartu Realisasi dan Rencana tersusun ke bawah.

![Input Harian di ponsel](img/22-mobile-input-harian.png)

![Memilih tanggal di ponsel](img/23-mobile-pilih-tanggal.png)

![Menu di ponsel](img/24-mobile-menu.png)

---

## Pesan yang sering muncul

| Pesan | Artinya dan yang perlu dilakukan |
| --- | --- |
| Catatan hasil wajib diisi. | Realisasi yang dicentang harus punya catatan. Isi catatannya. |
| Tanggal laporan di luar bulan berjalan. | Hanya bulan berjalan yang bisa diisi. |
| Realisasi hari kerja sebelumnya sudah di luar batas edit. | Hari kerja yang ingin diisi sudah lewat batas bulan. Lihat aturan [awal bulan](#memilih-tanggal-laporan). |
| Tanggal itu sudah tercatat sebagai izin/cuti/sakit, realisasi tidak bisa diisi. | Batalkan izin lebih dulu, atau pilih tanggal lain. |
| Bukan anggota aktif project ini. | Minta admin menambahkan Anda ke project. |
| Hanya file JPG/PNG yang diizinkan. | Ganti file dengan gambar JPG atau PNG. |
| Ukuran file maksimal 5 MB. | Kecilkan ukuran gambar. |
| Maksimal 5 lampiran per pekerjaan. | Hapus lampiran lama dulu. |
| Gagal menyimpan, coba lagi. | Periksa koneksi lalu ulangi. Tidak ada data yang tersimpan sebagian. |
