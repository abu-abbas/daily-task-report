# Stage 08 — Verifikasi akhir dan operasi lokal

- Status: Sebagian — verifikasi lokal dan backup/restore terbukti (2026-12-03); verifikasi akhir seluruh cakupan menunggu Stage 5–7.
- Prasyarat: Stage 1–7 untuk penyelesaian seluruh cakupan; sebagian verifikasi dapat dilakukan selama tahap sebelumnya.
- Keputusan: [ADR-0001](../adr/0001-stack-typescript.md), [ADR-0002](../adr/0002-database-sqlite.md), [ADR-0003](../adr/0003-login-session.md), [ADR-0004](../adr/0004-hak-akses.md), [ADR-0019](../adr/0019-word-per-tipe.md), [ADR-0020](../adr/0020-operasional-lokal.md), [ADR-0023](../adr/0023-mobile-first.md), [ADR-0024](../adr/0024-tema.md), [ADR-0025](../adr/0025-metode-ponytail.md), [ADR-0026](../adr/0026-kalender-kerja-tahunan.md).

## Cakupan

- Jalankan pemeriksaan integrasi login → input → edit/izin → riwayat → dashboard → ekspor.
- Periksa batas bulan, kalender kerja, otorisasi API/file, dan rollback transaksi yang relevan.
- Periksa mobile/laptop, light/dark mode, label, focus keyboard, serta feedback validasi.
- Dokumentasikan setup, menjalankan aplikasi, konfigurasi minimum, dan backup/restore PostgreSQL (`pg_dump`/`pg_restore`, [ADR-0049](../adr/0049-hono-drizzle-postgres.md)) beserta attachment.

## Kriteria selesai dan pemeriksaan

- [x] Pemeriksaan bermakna untuk alur bisnis utama dan typecheck lolos; keterbatasan yang masih ada dicatat. (Lihat bukti; keterbatasan tercatat di bawah.)
- [x] Data PostgreSQL dan attachment dapat dipulihkan bersama dari backup dan dibaca kembali.
- [x] Instruksi lokal dapat diikuti dari setup baru.
- [ ] Tidak menyatakan seluruh aplikasi selesai bila template atau fitur wajib lain masih menunggu input.

## Dependensi terbuka

Selesaikan keputusan terbuka yang memengaruhi fitur; deployment publik bukan kriteria tahap ini. Lihat [daftar keputusan terbuka](../open-decisions.md).

## Bukti pelaksanaan

Tanggal 2026-12-03. Panduan operasional: [operasional.md](../operasional.md). Skrip: `scripts/backup.sh`, `scripts/restore.sh`.

| Kriteria | Bukti |
| --- | --- |
| Alur utama dan typecheck | `bun test` server 243 lolos, 0 gagal; `tsc` server dan `vue-tsc` frontend bersih; build frontend sukses; hook commit 9 pemeriksaan lolos. Browser (Chromium): [uji-browser](../bukti-pengujian.md) 15/15, [uji-lampiran](../bukti/uji-lampiran.json) 6/6, [uji-perbaikan](../bukti/uji-perbaikan.json) 7/7. Hak akses diuji per peran (tenaga ahli, atasan, supervisi, admin) pada dashboard dan menu admin; tema terang/gelap dan ponsel tercakup tangkapan layar manual ([docs/manual](../manual/README.md)). |
| Backup/restore | Mode PGlite dan PostgreSQL 16 sungguhan: arsip dibuat, data dihapus, dipulihkan; jumlah baris per tabel dan hash seluruh file lampiran identik; server hidup lagi, login dan input harian terbaca, lampiran terunduh. Restore ditolak bila tujuan berisi data; `--timpa` menyisihkan data lama. Rincian: [operasional.md](../operasional.md#bukti-pengujian-backuprestore). |
| Aksesibilitas | Audit axe-core: 5 jenis pelanggaran ditemukan lalu diperbaiki, hasil akhir 0 ([uji-aksesibilitas-audit](../bukti/uji-aksesibilitas-audit.cjs), [dialog](../bukti/uji-aksesibilitas-dialog.cjs)). |
| Setup baru | Clone baru: `bun install --frozen-lockfile`, `bun run migrate`, `buat-admin`, server hidup (`/api/health` ok), login 200, build frontend sukses. |

### Keterbatasan yang tercatat

- Stage 5 (akses supervisi/atasan membaca riwayat bawahan, tautan commit SSO), Stage 6 (indikator nyangkut belum terlihat di UI dengan data berumur) dan Stage 7 (ekspor Word per template) belum dicentang, jadi aplikasi **belum dinyatakan selesai**.
- Browser: hanya Chromium; tempel/seret diuji dengan clipboard dan drag event browser, bukan dari file manager OS.
- Backup hanya diuji di Linux dengan `pg_dump`/`pg_restore`; restore antar-mode (PGlite ke Postgres) tidak didukung; tidak ada penjadwalan backup otomatis (cron diserahkan ke operator).
- Aksesibilitas: audit otomatis axe-core (WCAG 2.0/2.1 A dan AA) pada 19 halaman (tenaga ahli, atasan, admin, login; terang desktop dan gelap ponsel) plus 14 keadaan dialog/form: awalnya 5 jenis pelanggaran (tombol heatmap, pemicu sidebar, trigger select, daftar sidebar, checkbox catatan, kontras), semua diperbaiki, hasil akhir 0 pelanggaran. Axe hanya menangkap sebagian masalah; uji dengan pembaca layar dan navigasi keyboard menyeluruh belum dilakukan.
