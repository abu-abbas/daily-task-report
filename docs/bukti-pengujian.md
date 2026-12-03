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
- Tempel dan seret kini diuji dengan clipboard dan drag event browser (lihat pembaruan di bawah).
- Indikator task nyangkut belum terlihat di browser (butuh data berumur 5 hari kerja); logikanya hanya tercakup test server, bukan UI.
- Hanya Chromium. Safari dan Firefox belum dicoba.
- Dashboard: admin kini boleh melihat semua tenaga ahli (keputusan pemilik, commit `8e4242a`); D6 di atas mencerminkan perilaku lama.
- Kriteria Stage 6 belum dicentang di TODO karena kriteria rekap/ambang belum seluruhnya terbukti di UI.

## Pembaruan: tempel dan seret sungguhan (2026-12-03)

Keterbatasan "hanya event buatan" di atas ditindaklanjuti dengan [`bukti/uji-lampiran.cjs`](bukti/uji-lampiran.cjs) (hasil: [`bukti/uji-lampiran.json`](bukti/uji-lampiran.json), [tangkapan layar](bukti/uji-lampiran.png)). Chromium, data uji baru.

| Pemeriksaan | Cara | Hasil |
| --- | --- | --- |
| Tempel gambar | PNG ditulis ke clipboard browser (`navigator.clipboard.write`), area difokus, tombol Ctrl+V sungguhan | lolos (0 → 1) |
| Seret file | `Input.dispatchDragEvent` (CDP) dengan file dari disk: dragEnter, dragOver, drop pada area | lolos (1 → 2) |
| Pilih file | Klik tombol lampiran, dialog pemilih file sungguhan | lolos (2 → 3) |
| Tempel teks | Clipboard berisi teks, Ctrl+V | tidak menambah lampiran |
| Batas | Tempel terus sampai penuh | berhenti di 5 per log |

Masih tersisa: hanya Chromium (Firefox dan Safari belum ada di lingkungan ini), dan seret dari file manager OS sebenarnya hanya disimulasikan lewat CDP.

Perbaikan temuan lain diuji dengan [`bukti/uji-perbaikan.cjs`](bukti/uji-perbaikan.cjs) ([hasil](bukti/uji-perbaikan.json), [tangkapan layar](bukti/uji-perbaikan-izin.png)): 7 dari 7 lolos. Realisasi tunggal bisa dibatalkan (Simpan aktif setelah centang dilepas, realisasi terhapus di server); hari izin berwarna kuning di heatmap, tooltip menyebut jenisnya, klik membuka detail izin.

Stage 5, akses hierarki: [`bukti/uji-riwayat-bawahan.cjs`](bukti/uji-riwayat-bawahan.cjs) ([hasil](bukti/uji-riwayat-bawahan.json)) 19 dari 19 lolos untuk supervisi dan atasan (pemilih, heatmap, detail berkendala tanpa tombol ubah), tenaga ahli (tanpa pemilih, 403) dan admin (403). Lampiran bawahan: lihat `server/tests/riwayat-hierarki.test.ts`.
