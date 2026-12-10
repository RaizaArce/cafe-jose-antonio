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
# Session key: from Entorno if set, else generated once and kept in /data.
if [ -z "$SESSION_SECRET" ]; then
  [ -s /data/session_secret ] || node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))" > /data/session_secret
  SESSION_SECRET=$(cat /data/session_secret); export SESSION_SECRET
fi
export NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
node server.js >> "$LOG" 2>&1
serve_log "el servidor se detuvo"
