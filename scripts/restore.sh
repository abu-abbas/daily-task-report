#!/usr/bin/env bash
# Pulihkan arsip dari scripts/backup.sh: database dan file dipulihkan bersamaan.
#
#   scripts/restore.sh ARSIP.tar.gz [--timpa]
#
# Server HARUS dimatikan. Tanpa --timpa, restore menolak jalan kalau tujuan sudah berisi data.
# Dengan --timpa, file lama dipindah ke <nama>.sebelum-restore-<waktu> (tidak dihapus), dan di
# mode Postgres tabel yang ada diganti isi backup (pg_restore --clean --if-exists).
# Mode (postgres/pglite) ditentukan oleh isi arsip dan harus cocok dengan DATABASE_URL saat ini.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ARSIP="${1:-}"; shift || true
TIMPA=0
[ "${1:-}" = "--timpa" ] && TIMPA=1
[ -f "$ARSIP" ] || { echo "Pemakaian: scripts/restore.sh ARSIP.tar.gz [--timpa]" >&2; exit 2; }

DATA_DIR="${DATA_DIR:-$ROOT/data}"
mkdir -p "$DATA_DIR"
DATA_DIR="$(cd "$DATA_DIR" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
tar -C "$TMP" -xzf "$ARSIP"
ISI="$(ls -d "$TMP"/laporan-backup-*)"
MODE="$(sed -n 's/^mode=//p' "$ISI/MANIFEST.txt")"

PORT="${PORT:-3001}"
if curl -fs --max-time 2 "http://localhost:$PORT/api/health" >/dev/null 2>&1; then
  echo "Server masih jalan di :$PORT. Matikan dulu." >&2; exit 1
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
pindahkan() { # pindahkan <path>: sisihkan data lama, atau tolak
  local p="$1"
  [ -e "$p" ] || return 0
  if [ "$TIMPA" -eq 0 ]; then echo "$p sudah ada. Pakai --timpa untuk menggantinya (yang lama disimpan)." >&2; exit 1; fi
  mv "$p" "$p.sebelum-restore-$STAMP"
}

if [ "$MODE" = postgres ]; then
  [ -n "${DATABASE_URL:-}" ] || { echo "Arsip mode postgres, tapi DATABASE_URL kosong." >&2; exit 1; }
  command -v pg_restore >/dev/null || { echo "pg_restore tidak ada." >&2; exit 1; }
  TABEL="$(psql "$DATABASE_URL" -Atc "select count(*) from information_schema.tables where table_schema='public'")"
  if [ "$TABEL" -gt 0 ] && [ "$TIMPA" -eq 0 ]; then
    echo "Database tujuan sudah berisi $TABEL tabel. Pakai --timpa untuk menggantinya." >&2; exit 1
  fi
  pg_restore --clean --if-exists --no-owner --exit-on-error --dbname "$DATABASE_URL" "$ISI/db.dump"
else
  [ -z "${DATABASE_URL:-}" ] || { echo "Arsip mode pglite, tapi DATABASE_URL terisi." >&2; exit 1; }
  pindahkan "$DATA_DIR/pglite"
  cp -a "$ISI/pglite" "$DATA_DIR/pglite"
fi

for d in attachments laporan-template laporan-terkirim; do
  if [ -d "$ISI/$d" ]; then
    pindahkan "$DATA_DIR/$d"
    cp -a "$ISI/$d" "$DATA_DIR/$d"
  fi
done
echo "Restore ($MODE) selesai ke $DATA_DIR. Jalankan server lagi."
