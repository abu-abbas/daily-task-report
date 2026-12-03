# Operasional lokal: setup, konfigurasi, backup dan restore

Panduan untuk menjalankan aplikasi dari checkout baru dan mengamankan datanya. Rujukan keputusan: [ADR-0020](adr/0020-operasional-lokal.md), [ADR-0049](adr/0049-hono-drizzle-postgres.md).

## Setup dari nol

Prasyarat: [Bun](https://bun.sh). Tidak perlu memasang PostgreSQL untuk lokal: selama `DATABASE_URL` kosong aplikasi memakai PGlite (data di `DATA_DIR/pglite`).

```sh
bun install --frozen-lockfile
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env
bun run migrate
bun --cwd=server run buat-admin --email admin@kantor.go.id --password 'rahasia123' --nama 'Admin'
bun run dev:server      # terminal 1, :3001
bun run dev:frontend    # terminal 2, :5173
```

Buka `http://localhost:5173` dan masuk dengan admin tadi. Daftar langkah ini diuji dari clone baru (install, migrate, buat admin, server hidup, login 200, build frontend berhasil).

## Konfigurasi minimum

| Variabel | Perlu diisi? | Catatan |
| --- | --- | --- |
| `DATABASE_URL` | Hanya di server | Kosong = PGlite lokal. Contoh: `postgres://laporan:laporan@localhost:5432/laporan_harian` |
| `DATA_DIR` | Disarankan di server | Folder attachment, template Word, log, dan PGlite. Default `data/` di root repo. |
| `TZ` | Ya | `Asia/Jakarta` |
| `NODE_ENV` | Di produksi | `production` (cookie `Secure`) |
| `PORT` | Tidak | Default 3001 |

Selengkapnya: `server/.env.example` dan bagian "Menjalankan di server" di [README](../README.md).

## Yang harus dibackup

| Data | Lokasi | Mode |
| --- | --- | --- |
| Database | server PostgreSQL (`DATABASE_URL`) | Postgres |
| Database | `DATA_DIR/pglite` | PGlite |
| Attachment (lampiran gambar) | `DATA_DIR/attachments` | keduanya |
| Template Word tenaga ahli | `DATA_DIR/laporan-template` | keduanya |
| Laporan Word yang sudah dikirim | `DATA_DIR/laporan-terkirim` | keduanya |

`DATA_DIR/logs` tidak dibackup. Database dan file harus dibackup **bersamaan**: tabel `attachments` hanya menyimpan path, jadi database tanpa file (atau sebaliknya) membuat lampiran hilang.

## Backup

```sh
scripts/backup.sh                    # hasil: backup/laporan-backup-<waktu>.tar.gz
scripts/backup.sh --ke /mnt/disk2    # folder tujuan lain
```

- **Postgres** (`DATABASE_URL` terisi): memakai `pg_dump --format=custom`; server boleh tetap jalan. Perlu `pg_dump` terpasang.
- **PGlite** (`DATABASE_URL` kosong): menyalin folder `pglite`. **Matikan server dulu**; skrip menolak jalan kalau `:PORT/api/health` masih menjawab (lewati dengan `--paksa` bila sadar risikonya).
- Pasang `DATA_DIR` yang sama dengan server saat menjalankan skrip. Untuk berkala, panggil dari cron dan salin arsip ke disk atau mesin lain; arsip yang hanya ada di mesin yang sama bukan backup.

## Restore

```sh
# server dimatikan
scripts/restore.sh backup/laporan-backup-20261203-121803.tar.gz
```

- Mode ditentukan isi arsip dan harus cocok dengan `DATABASE_URL` saat ini (arsip Postgres perlu `DATABASE_URL`, arsip PGlite perlu `DATABASE_URL` kosong).
- Tanpa `--timpa`, skrip menolak jika tujuan sudah berisi data (database Postgres yang sudah punya tabel, atau folder `pglite`/`attachments`/`laporan-template`/`laporan-terkirim` yang sudah ada), dan tidak mengubah apa pun.
- Dengan `--timpa`, folder lama tidak dihapus tetapi dipindah ke `<nama>.sebelum-restore-<waktu>`; di Postgres tabel diganti isi backup (`pg_restore --clean --if-exists`).
- Setelah restore, jalankan server lagi. Migration yang belum ada di backup lama otomatis dijalankan saat startup.

## Bukti pengujian backup/restore

Diuji 2026-12-03 dengan data contoh (5 user, 75 log, 5 lampiran, 2 kendala, 3 libur):

| Skenario | Hasil |
| --- | --- |
| PGlite: backup, restore ke folder kosong | Jumlah baris per tabel sama; hash seluruh file lampiran sama |
| PGlite: restore ke folder yang sudah ada | Ditolak tanpa `--timpa`; dengan `--timpa` folder lama disisihkan |
| PostgreSQL 16 sungguhan: backup lalu database di-drop dan folder data dihapus | Restore memulihkan jumlah baris dan hash file yang sama |
| PostgreSQL: restore ke database yang masih berisi | Ditolak ("sudah berisi 14 tabel"), tidak ada perubahan |
| PostgreSQL: server dijalankan lagi di data hasil restore | Login berhasil, input harian terbaca, lampiran terunduh (200, `image/png`) dengan isi identik |

Keterbatasan: restore ke versi aplikasi yang jauh lebih baru bergantung pada migration; restore antar-mode (PGlite ke Postgres atau sebaliknya) tidak didukung skrip ini.
