# ADR-0034: Akses histori mengikuti hubungan aktif

- Status: diterima.
- Tanggal: 2026-09-05.
- Stage: 0, 1, 2, 5, 6, dan 7.

## Konteks

Pengguna menyetujui tenaga ahli tetap membaca histori miliknya setelah keluar project, atasan/supervisi aktif dapat membaca histori tenaga ahli saat ini, serta admin tidak otomatis mengedit laporan orang lain.

## Keputusan

- Tenaga ahli tetap dapat membaca laporan miliknya setelah keanggotaan project berakhir.
- Supervisi membaca histori tenaga ahli yang saat ini berada di bawahnya.
- Atasan membaca histori tenaga ahli melalui supervisi yang saat ini berada di bawahnya.
- Admin mengelola data master; status admin sendiri tidak memberi hak mengedit laporan orang lain.

## Konsekuensi

Pergantian hubungan dapat mengubah pembaca histori: pengelola baru memperoleh cakupan dan pengelola lama kehilangan cakupan yang sudah tidak dimilikinya. Aturan yang sama berlaku pada API, detail, attachment, dan ekspor. Tidak perlu menyimpan snapshot hubungan organisasi per log untuk kebijakan akses ini.

Keputusan ini mengatur baca. Kebijakan koreksi laporan pribadi setelah keluar project masih perlu dirinci pada Stage 4; jangan menyamakannya dengan izin menambah pekerjaan baru pada project lama.

## Status implementasi

- 2026-09-08: tenaga ahli membaca riwayat sendiri tanpa batas bulan.
- 2026-12-03: supervisi dan atasan membaca riwayat (heatmap, daftar, detail) dan lampiran bawahan lewat `?userId=`, hanya baca. Cakupan memakai `server/src/cakupan.ts` (`orangDalamCakupan`), tanpa admin. Admin memang boleh melihat **Dashboard tim** atas keputusan pemilik (2026-12-03), tetapi tetap tidak membaca riwayat/lampiran orang lain. Ekspor laporan orang lain: lihat keputusan di bawah (dibangun 2026-12-03).

## Keputusan tambahan (2026-12-03): unduh laporan orang lain

Fitur ini **dibangun 2026-12-03** dengan syarat "kirim laporan" (di bawah). Pemilik memutuskan **admin boleh** melakukannya, tidak dikecualikan seperti di Riwayat dan lampiran. Atasan dan supervisi juga boleh, dengan cakupan yang sama seperti Riwayat bawahan (tenaga ahli di bawahnya, hanya baca). Template yang dipakai adalah **milik bawahan** (pemilik laporan), bukan milik pengunduh. Aturan Riwayat/lampiran di atas tidak berubah (admin tetap tidak membaca).

### Syarat "kirim laporan" (2026-12-03)

Atas permintaan pemilik: **sebelum dikirim, hanya pemiliknya yang boleh melihat laporan**. Tenaga ahli menekan **Kirim laporan** di halaman Laporan; server membuat snapshot Word dari template miliknya dan menyimpannya (`laporan_terkirim`, file di `DATA_DIR/laporan-terkirim`). Baru setelah itu supervisi, atasan, dan admin (cakupan: Riwayat bawahan; admin semua tenaga ahli) dapat mengunduh snapshot tersebut, hanya baca. Belum dikirim → 404; di luar cakupan → 403. Kirim ulang menimpa snapshot lama (satu per orang per bulan); yang diunduh pembaca adalah versi yang terkirim, bukan data terkini.
