# Checklist pekerjaan Laporan Harian

Posisi saat ini: aplikasi fungsional sudah berjalan (Bun + Vue 3, backend+frontend nyata, bukan cuma preview). **Stage 1 selesai. Stage 2 selesai. Stage 3 (Input Harian) selesai** — checklist realisasi, kerjaan tambahan, cold start, rencana manual, dan simpan atomik sudah end-to-end (backend+frontend+test) dan terverifikasi di browser. **Stage 4 (Koreksi, izin, penutupan) selesai**: pilih tanggal laporan (backdate dalam bulan berjalan), edit data tersimpan, form izin ([ADR-0044](adr/0044-tanggal-laporan-dan-izin.md)), dan penutupan task ([ADR-0045](adr/0045-penutupan-task.md)) semuanya end-to-end (backend+frontend+test) dan terverifikasi di browser. **Stage 5 (Kendala, attachment, riwayat) hampir selesai**: kendala ([ADR-0015](adr/0015-kendala.md)), attachment gambar ([ADR-0016](adr/0016-attachment.md)), dan riwayat per tanggal baca-sendiri ([ADR-0034](adr/0034-akses-histori.md), tampilan heatmap+daftar realisasi) sudah end-to-end (backend+frontend+test) dan terverifikasi di browser; tautan commit GitLab masih menyusul (menunggu SSO GitLab, [ADR-0038](adr/0038-sso-gitlab.md)), begitu juga akses supervisi/atasan membaca histori bawahan (cakupan inti ADR-0034 yang belum dibangun). **Stage 7 (Ekspor) dimulai lebih awal sebagian**: ekspor PDF generik satu layout ([ADR-0019](adr/0019-word-per-tipe.md) bagian implementasi awal) sudah end-to-end buat validasi data laporan, sebelum layout Word asli per tipe programmer (masih menunggu template dan Q-06). Stage 6 (Dashboard) belum dikerjakan — masih ada 2 keputusan terbuka (Q-01/Q-02) yang perlu diklarifikasi user dulu.

## Cara memakai checklist

1. Mulai dari item belum selesai pada stage aktif; baca ADR dan file stage yang ditautkan.
2. Selesaikan keputusan terbuka yang memengaruhi pekerjaan tersebut. Jangan menganggap usulan sudah disetujui.
3. Kerjakan cakupan minimum dengan ponytail, termasuk UI/backend dan pemeriksaan yang relevan.
4. Centang kriteria pada file stage setelah ada bukti pemeriksaan; catat hasil dan keterbatasannya di bagian Bukti pelaksanaan.
5. Centang stage di halaman ini hanya jika seluruh kriteria wajibnya terpenuhi. Perbarui status di indeks dokumentasi agar konsisten.

ADR menjadi sumber keputusan, file stage menjadi sumber kriteria selesai, dan halaman ini menjadi navigasi progres. Tidak perlu menyalin semua checklist detail ke sini.

## Persiapan

- [x] Simpan spec awal dan referensi UI.
- [x] Catat [contoh pengaturan libur berbentuk rentang](references/holiday-settings.md) serta usulan penerapannya pada kalender bersama; skema fisik belum final.
- [x] Dokumentasikan keputusan dalam ADR dan rencana Stage 0–8.
- [x] Hubungkan repo ke GitHub dan push commit dokumentasi awal.
- [x] Aktifkan hook Conventional Commits dan verifikasi pesan valid/invalid; bukti pada [ADR-0027](adr/0027-hook-conventional-commits.md).
- [x] Commit dan push perubahan tooling hook serta dokumentasi (hook `.githooks` dan `commitlint.config.js` sudah ter-commit dan terpush; hook aktif memvalidasi tiap commit).

## Stage 0 (selesai) — arsip keputusan dasar

- [x] Tetapkan kalender bersama oleh admin, pola awal Senin–Jumat, dan blok submit jika kalender belum tersedia — [ADR-0028](adr/0028-pengelolaan-kalender.md).
- [x] Tetapkan hierarki atasan → banyak supervisi → banyak tenaga ahli — [ADR-0031](adr/0031-hierarki-supervisi.md), menggantikan ADR-0029.
- [x] Tetapkan pengecualian pengisian/koreksi realisasi hari kerja terakhir bulan lalu pada hari kerja pertama bulan baru — [ADR-0030](adr/0030-pengecualian-awal-bulan.md).
- [x] Tetapkan Asia/Jakarta, cuti pribadi terpisah, dan tanggal log tersimpan tidak berubah — [ADR-0032](adr/0032-tanggal-bisnis.md). Detail generate ulang dan hitungan nyangkut dilanjutkan pada Stage 2/6.
- [x] Pastikan supervisi memiliki akun login dan akses laporan tenaga ahli di bawahnya — [ADR-0031](adr/0031-hierarki-supervisi.md).
- [x] Tetapkan rangkap peran, akses histori berdasarkan hubungan aktif, dan batas hak admin — [ADR-0033](adr/0033-rangkap-peran.md) / [ADR-0034](adr/0034-akses-histori.md). Detail provisioning dan koreksi setelah keluar project dilanjutkan pada Stage 1/2/4.
- [x] Tetapkan skema fisik final (DDL) dan framework backend sebelum migration — [ADR-0035](adr/0035-backend-framework.md), [ADR-0036](adr/0036-skema-fisik-stage1.md), [ADR-0037](adr/0037-library-frontend-tambahan.md) menutup Q-03. Migration sudah dijalankan sejak Stage 1 dan diperbarui lagi di Stage 2 (tabel `holidays` menggantikan `work_calendar`, ADR-0026 revisi).
- [x] Buat wireframe Input Harian mobile-first beserta keadaan kosong, task dicentang, catatan wajib, kendala, attachment, izin, dan feedback validasi; lihat [bahan review](stages/00-review.md). Belum berupa halaman browser.
- [x] Lengkapi rancangan Riwayat dan Dashboard; [preview](stages/00-preview.html) lolos 12 kombinasi layar/tema/viewport dan pemeriksaan interaksi dasar. Bukti pada Stage 0.
- [x] Catat jawaban serta koreksi terbaru di ADR dan perbarui [keputusan terbuka](open-decisions.md). Skema fisik dan rincian tahap berikutnya tetap dipisahkan dari keputusan pengguna.
- [x] Selesaikan seluruh kriteria [Stage 0](stages/00-keputusan-desain.md).

Langkah berikutnya: lanjut Stage 5 (kendala, attachment, riwayat). Template Word menunggu Stage 7.

## Urutan implementasi

- [x] **[Stage 1 — Fondasi dan akses](stages/01-fondasi-akses.md):** Selesai — setup aplikasi, migration, login/session, dan layout dasar (mobile/laptop, kedua tema) terverifikasi (lihat bukti pelaksanaan).
- [x] **[Stage 2 — User, project, kalender](stages/02-user-project.md):** Selesai — pengelolaan user, project, keanggotaan, dan kalender/libur end-to-end (backend+frontend+test); kriteria pembatasan pencatatan di luar keanggotaan terverifikasi lewat endpoint Stage 3.
- [x] **[Stage 3 — Input harian](stages/03-input-harian.md):** Selesai — checklist realisasi, kerjaan tambahan, cold start, rencana manual, dan simpan atomik, end-to-end (backend+frontend+test) dan diverifikasi visual di browser (mobile/laptop, light/dark).
- [x] **[Stage 4 — Koreksi, izin, penutupan](stages/04-koreksi-izin-penutupan.md):** Selesai — pilih tanggal laporan/edit/izin dan penutupan task eksplisit, end-to-end (backend+frontend+test) dan diverifikasi visual di browser.
- [ ] **[Stage 5 — Kendala, attachment, riwayat](stages/05-kendala-attachment-riwayat.md):** hampir selesai — kendala, attachment, riwayat baca-sendiri, dan impor commit GitLab (PAT, ADR-0047) sudah jalan. Akses supervisi/atasan membaca riwayat bawahan sudah jalan (ADR-0034, hanya baca). Belum dicentang karena sisa: tautan commit lewat SSO (ADR-0039, menunggu ADR-0038). Catatan UX: setelah Simpan, Input Harian tetap di halaman dan memperingatkan perubahan yang belum tersimpan.
- [x] **[Stage 6 — Dashboard](stages/06-dashboard.md):** Selesai — rekap per tim (supervisi, atasan, admin), filter tanggal/project/orang, dan indikator task nyangkut berdasarkan kalender kerja; terbukti lewat test server dan browser.
- [ ] **[Stage 7 — Word per tipe programmer](stages/07-ekspor-word.md):** terima template, selesaikan Q-06, lalu verifikasi ekspor per orang/bulan untuk setiap tipe yang disepakati.
- [ ] **[Stage 8 — Verifikasi lokal](stages/08-verifikasi-lokal.md):** sebagian selesai — backup/restore (PGlite dan PostgreSQL) dan setup dari nol terbukti, panduan di [operasional.md](operasional.md). Belum dicentang karena verifikasi akhir seluruh cakupan menunggu Stage 5–7.

Stage 3 adalah titik uji pertama alur bisnis utama, bukan tanda seluruh aplikasi selesai. Template Word yang belum tersedia tidak menghalangi Stage 1–6.

## Ditunda sampai dibutuhkan

- **Semantic-release dan CI:** saat pipeline release dikerjakan, tambahkan validasi commit di CI dan preset release yang konsisten dengan [ADR-0027](adr/0027-hook-conventional-commits.md).
- **Deployment untuk tim:** tentukan server dan operasional setelah validasi lokal; belum menjadi pekerjaan aktif.

Daftar ini tidak menambah fitur di luar [keputusan dan tahapan yang disepakati](README.md).
