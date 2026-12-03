# Bukti pengujian

Aturan kerja: setiap perubahan diuji dulu, dan hasilnya dilampirkan pada commit yang bersangkutan (di pesan commit, dengan rincian di sini). Berkas ini mencatat pengujian browser untuk empat commit yang sebelumnya di-push tanpa bukti.

- Tanggal: 2026-12-03, Chromium (Playwright), data uji baru (PGlite sementara, dibuang setelahnya).
- Skrip: [`bukti/uji-browser.cjs`](bukti/uji-browser.cjs) · hasil mentah: [`bukti/hasil-uji.json`](bukti/hasil-uji.json).
- Otomatis: `bun test` di `server` = 240 lolos, 0 gagal; `tsc --noEmit` bersih; `bun run build` frontend sukses.
- Hasil browser: **15 dari 15 lolos**.

| Commit | Pemeriksaan | Hasil |
| --- | --- | --- |
| `e0e708e` simpan tetap di halaman | A1 setelah Simpan tetap di `/input`; A2 tombol Lampiran muncul | lolos |
| `e0e708e` peringatan belum tersimpan | B1 pindah halaman dengan perubahan memunculkan konfirmasi; B2 batal tetap di `/input`; B3 tanpa perubahan pindah tanpa konfirmasi | lolos |
| `a1f285b` lampiran tempel/seret | C1 tempel gambar terunggah; C2 seret-lepas terunggah; C3 file non-gambar ditolak dengan pesan dan tidak jadi lampiran | lolos |
| `7e3ce5c` dashboard tim | D1/D2 tenaga ahli: 403 dan tanpa menu; D3/D4 atasan: menu tampil dan kegiatan bawahan terlihat; D5 supervisi: 200; D6 admin tanpa peran atasan/supervisi: 403 | lolos |
| `321b2dc` dokumen | tidak ada kode, tidak perlu uji | - |

Tangkapan layar: [simpan](bukti/a-simpan-tetap-di-halaman.png), [lampiran](bukti/c-lampiran-tempel-seret.png), [dashboard](bukti/d-dashboard-atasan.png), [mobile gelap](bukti/e-input-mobile-dark.png).

## Temuan dan keterbatasan

- Ditemukan saat uji: breadcrumb halaman Dashboard tertulis "Ruang kerja". Diperbaiki (`AppShell.vue`).
- Tempel dan seret diuji lewat event yang dibangkitkan skrip, bukan tempel dari clipboard sistem atau seret dari file manager sungguhan.
- Indikator task nyangkut belum terlihat di browser (butuh data berumur 5 hari kerja); logikanya hanya tercakup test server, bukan UI.
- Hanya Chromium. Safari dan Firefox belum dicoba.
- Dashboard: admin tanpa peran atasan/supervisi mendapat 403 sebagai keputusan default; menunggu persetujuan pemilik produk.
- Kriteria Stage 6 belum dicentang di TODO karena kriteria rekap/ambang belum seluruhnya terbukti di UI.
