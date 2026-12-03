#!/usr/bin/env bash
# Backup database + file (attachment dan template Word) jadi satu arsip .tar.gz.
#
#   scripts/backup.sh [--ke FOLDER] [--paksa]
#
# - DATABASE_URL terisi  -> pg_dump (format custom) ke db.dump. Server boleh tetap jalan.
# - DATABASE_URL kosong  -> mode PGlite: folder DATA_DIR/pglite disalin. Server HARUS dimatikan
#   dulu (folder itu hanya aman dibuka satu proses); --paksa melewati pemeriksaan itu.
# DATA_DIR default: <root repo>/data. Log tidak ikut dibackup.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DATA_DIR="$(cd "${DATA_DIR:-$ROOT/data}" 2>/dev/null && pwd || true)"
KE="$ROOT/backup"
PAKSA=0
while [ $# -gt 0 ]; do
  case "$1" in
    --ke) KE="$2"; shift 2 ;;
    --paksa) PAKSA=1; shift ;;
    *) echo "Argumen tidak dikenal: $1" >&2; exit 2 ;;
  esac
done

[ -n "$DATA_DIR" ] || { echo "DATA_DIR tidak ditemukan." >&2; exit 1; }
mkdir -p "$KE"
STAMP="$(date +%Y%m%d-%H%M%S)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
ISI="$TMP/laporan-backup-$STAMP"
mkdir -p "$ISI"

if [ -n "${DATABASE_URL:-}" ]; then
  MODE=postgres
  command -v pg_dump >/dev/null || { echo "pg_dump tidak ada (pasang postgresql-client)." >&2; exit 1; }
  pg_dump --format=custom --no-owner --file "$ISI/db.dump" "$DATABASE_URL"
else
  MODE=pglite
  PORT="${PORT:-3001}"
  if [ "$PAKSA" -eq 0 ] && curl -fs --max-time 2 "http://localhost:$PORT/api/health" >/dev/null 2>&1; then
    echo "Server masih jalan di :$PORT. Matikan dulu (atau pakai --paksa)." >&2
    exit 1
  fi
  [ -d "$DATA_DIR/pglite" ] || { echo "Tidak ada $DATA_DIR/pglite." >&2; exit 1; }
  cp -a "$DATA_DIR/pglite" "$ISI/pglite"
fi

for d in attachments laporan-template laporan-terkirim; do
  [ -d "$DATA_DIR/$d" ] && cp -a "$DATA_DIR/$d" "$ISI/$d"
done

printf 'mode=%s\ndibuat=%s\n' "$MODE" "$(date -Iseconds)" > "$ISI/MANIFEST.txt"
OUT="$KE/laporan-backup-$STAMP.tar.gz"
tar -C "$TMP" -czf "$OUT" "laporan-backup-$STAMP"
echo "Backup ($MODE) selesai: $OUT"
