#!/bin/sh
# Container start (VPS, Docker Manager). Fetches the latest main from GitHub,
# rebuilds only when the commit changed, then runs the standalone server.
# To update the live panel: push to main and restart the "cafe-panel" project.
# If anything fails, it serves the last log lines on port 3000 (Docker Manager
# shows no container logs) instead of restarting in a loop.
LOG=/data/arranque.log
mkdir -p /data

serve_log() {
  echo "FALLO: $1" >> "$LOG"
  exec node -e "require('http').createServer((q,s)=>{s.setHeader('content-type','text/plain; charset=utf-8');s.end(require('fs').readFileSync('$LOG','utf8').split('\n').slice(-150).join('\n'))}).listen(3000)"
}

# Every step chained with && ("set -e" is ignored inside "( ) ||").
build() {
  cd /src &&
  git fetch --depth 1 origin main &&
  git reset --hard origin/main || return 1
  REV=$(git rev-parse HEAD)
  [ -f /build/app/server.js ] && [ "$(cat /build/rev 2>/dev/null)" = "$REV" ] && return 0
  echo "Compilando $REV"
  cd /src/web &&
  # npm install, not ci: the lock file is made on Windows (optional deps differ).
  npm install --no-audit --no-fund &&
  NEXT_PUBLIC_SITE_URL=https://cafeycacaojoseantonio.pe PGLITE_DIR=/tmp/build-db npm run build &&
  rm -rf /build/app.new &&
  cp -r .next/standalone /build/app.new &&
  cp -r .next/static /build/app.new/.next/static &&
  cp -r public drizzle scripts /build/app.new/ &&
  rm -rf /build/app && mv /build/app.new /build/app &&
  echo "$REV" > /build/rev
}

echo "=== arranque $(date) ===" > "$LOG"
( build ) >> "$LOG" 2>&1 || serve_log "compilación"
cd /build/app || serve_log "sin compilación"
# Private keys of the AI (AGENT_API_KEY, CHAT_WEBHOOK_URL…), one NAME='value'
# per line. Kept in /data because hPanel's Entorno does not save them.
if [ -f /data/claves.env ]; then set -a; . /data/claves.env; set +a; fi
# Session key: from Entorno if set, else generated once and kept in /data.
if [ -z "$SESSION_SECRET" ]; then
  [ -s /data/session_secret ] || node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))" > /data/session_secret
  SESSION_SECRET=$(cat /data/session_secret); export SESSION_SECRET
fi
# Daily backup (database + photos + vouchers) into /data/respaldos, kept 14
# days; downloadable from the panel (Ajustes → Respaldos). Runs once a day
# after 03:00 Lima time, and right away if today's is missing.
export BACKUP_DIR=/data/respaldos
backups() {
  # pg_dump must match the server (PostgreSQL 17): official repo, once per container.
  if ! pg_dump --version 2>/dev/null | grep -q " 17"; then
    echo "deb http://apt.postgresql.org/pub/repos/apt bookworm-pgdg main" > /etc/apt/sources.list.d/pgdg.list
    curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc | gpg --dearmor --yes -o /etc/apt/trusted.gpg.d/pgdg.gpg
    apt-get update -qq && apt-get install -y -qq postgresql-client-17 || { echo "No se pudo instalar pg_dump"; return; }
  fi
  while true; do
    today=$(TZ=America/Lima date +%F)
    hour=$(TZ=America/Lima date +%H)
    if ! ls -d "$BACKUP_DIR/${today}_"* >/dev/null 2>&1 && { [ "$hour" -ge 3 ] || ! ls -d "$BACKUP_DIR"/20* >/dev/null 2>&1; }; then
      TZ=America/Lima bash /src/web/scripts/respaldo.sh || echo "respaldo FALLÓ $(date)"
    fi
    sleep 1800
  done
}
backups >> /data/respaldos.log 2>&1 &

export NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
node server.js >> "$LOG" 2>&1
serve_log "el servidor se detuvo"
