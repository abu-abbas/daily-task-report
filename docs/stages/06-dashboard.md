# Stage 06 — Dashboard dan rekap atasan

- Status: Selesai (2026-12-03).
- Prasyarat: Stage 5 dan pemetaan tim pada Q-02.
- Keputusan: [ADR-0004](../adr/0004-hak-akses.md), [ADR-0006](../adr/0006-hari-kerja.md), [ADR-0010](../adr/0010-task-tanpa-pemilik.md), [ADR-0011](../adr/0011-kolaborasi-task.md), [ADR-0017](../adr/0017-task-nyangkut.md), [ADR-0025](../adr/0025-metode-ponytail.md), [ADR-0026](../adr/0026-kalender-kerja-tahunan.md).

## Cakupan

- Tampilkan siapa mengerjakan apa berdasarkan log; sediakan filter tanggal, project, dan orang dalam kewenangan pengguna.
- Tampilkan task open tanpa realisasi selama 5 hari kerja; gunakan tanggal dibuat bila belum memiliki realisasi.
- Hitung realisasi lintas user untuk aktivitas task dan jangan mereset indikator hanya karena rencana baru.
- Gunakan tabel kalender kerja tahunan yang sama dengan carry-over; hitung hari kerja berdasarkan status tanggal, termasuk libur tambahan.

## Kriteria selesai dan pemeriksaan

- [x] Atasan hanya melihat tim yang berada dalam cakupannya, termasuk hasil filter dan detail.
- [x] Task closed tidak masuk indikator; rencana baru saja tidak menghilangkan indikator.
- [x] Kasus sebelum/tepat/setelah ambang 5 hari kerja serta task tanpa realisasi menghasilkan hasil sesuai definisi kalender.
- [x] Rekap cocok dengan log sumber, tanpa penggandaan akibat join kendala/attachment.

## Dependensi terbuka

Q-01 dan Q-02. Lihat [daftar keputusan terbuka](../open-decisions.md).

## Bukti pelaksanaan

- `server/tests/dashboard.test.ts` (19 tes): cakupan supervisi/atasan/admin dan 403 di luar cakupan; filter tanggal, project, orang; tanpa penggandaan akibat join kendala/lampiran; ambang tepat 5 hari kerja (4 belum), task belum pernah direalisasi dihitung dari tanggal dibuat, rencana baru tidak mereset, task closed tidak masuk, realisasi lintas user mereset; hitung hari kerja melewati akhir pekan dan libur tambahan.
- Browser: [uji-browser](../bukti-pengujian.md) D1–D6 dan tangkapan layar task nyangkut dan filter di [manual](../manual/03-atasan.md).
- Keputusan: admin boleh melihat semua tenaga ahli (2026-12-03). Keterbatasan: hanya Chromium; rentang maksimal 62 hari dan 500 baris kegiatan.
