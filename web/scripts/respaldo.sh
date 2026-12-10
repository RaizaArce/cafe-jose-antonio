#!/bin/bash
# Daily backup for the cPanel server: database + product photos + vouchers.
# Cron (cPanel → Trabajos de cron), every day at 03:00:
#   0 3 * * * /bin/bash $HOME/<app>/scripts/respaldo.sh >> $HOME/respaldos/respaldo.log 2>&1
# Reads DATABASE_URL, UPLOADS_DIR, VOUCHERS_DIR from the app's .env (or the
# environment). Keeps the last KEEP_DAYS backups in BACKUP_DIR.
# See docs/despliegue.md (also how to restore).
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$APP_DIR/.env" ] && set -a && . "$APP_DIR/.env" && set +a

BACKUP_DIR="${BACKUP_DIR:-$HOME/respaldos}"
KEEP_DAYS="${KEEP_DAYS:-14}"
UPLOADS_DIR="${UPLOADS_DIR:-$APP_DIR/.data/uploads}"
VOUCHERS_DIR="${VOUCHERS_DIR:-$APP_DIR/.data/comprobantes}"
STAMP="$(date +%Y-%m-%d_%H%M)"
DEST="$BACKUP_DIR/$STAMP"

: "${DATABASE_URL:?Falta DATABASE_URL}"
mkdir -p "$DEST"
chmod 700 "$BACKUP_DIR"

pg_dump --no-owner --no-privileges --format=custom --file="$DEST/base.dump" "$DATABASE_URL"
[ -d "$UPLOADS_DIR" ] && tar -czf "$DEST/fotos.tar.gz" -C "$UPLOADS_DIR" .
[ -d "$VOUCHERS_DIR" ] && tar -czf "$DEST/comprobantes.tar.gz" -C "$VOUCHERS_DIR" .

# Delete backups older than KEEP_DAYS (only our dated folders).
find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -name '20??-??-??_????' -mtime +"$KEEP_DAYS" -exec rm -rf {} +

echo "$(date '+%F %T') respaldo OK: $DEST ($(du -sh "$DEST" | cut -f1))"
