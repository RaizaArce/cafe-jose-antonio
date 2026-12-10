#!/bin/sh
# Container start (VPS, Docker Manager). Fetches the latest main from GitHub,
# rebuilds only when the commit changed, then runs the standalone server.
# To update the live panel: push to main and restart the "cafe-panel" project.
set -e
cd /src
git fetch --depth 1 origin main
git reset --hard origin/main
REV=$(git rev-parse HEAD)
if [ "$(cat /build/rev 2>/dev/null)" != "$REV" ]; then
  echo "Compilando $REV …"
  cd /src/web
  npm ci --no-audit --no-fund
  NEXT_PUBLIC_SITE_URL=https://cafeycacaojoseantonio.pe PGLITE_DIR=/tmp/build-db NEXT_TELEMETRY_DISABLED=1 npm run build
  rm -rf /build/app.new
  cp -r .next/standalone /build/app.new
  cp -r .next/static /build/app.new/.next/static
  cp -r public drizzle scripts /build/app.new/
  rm -rf /build/app && mv /build/app.new /build/app
  echo "$REV" > /build/rev
fi
cd /build/app
export NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
exec node server.js
