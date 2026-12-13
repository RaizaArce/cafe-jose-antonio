# Despliegue, respaldo y acceso de emergencia

Hosting: cPanel de AQP Host (`cafeycacaojoseantonio.pe`), con Node.js 22, PostgreSQL, SSH y cron. Las claves del hosting **no** van en el repo.

## 1. Base de datos (una vez)
1. cPanel → **Bases de datos PostgreSQL**: crear la base (ej. `cafeycac_web`) y un usuario con contraseña larga; asignarle todos los privilegios.
2. `DATABASE_URL=postgresql://USUARIO:CLAVE@localhost:5432/BASE`
3. Al arrancar, la web crea las tablas (migraciones de `web/drizzle/`) y carga el catálogo inicial. No hay que correr SQL a mano.

## 2. Aplicación
1. Subir la carpeta `web/` (git o FTP) **fuera** de `public_html`, ej. `~/app`.
2. Por SSH, en `~/app`: `npm ci` y `npm run build`.
3. Crear `~/app/.env` (ver `web/.env.example`):
   - `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD` (solo primer ingreso)
   - `UPLOADS_DIR=/home/cafeycac/datos/fotos`, `VOUCHERS_DIR=/home/cafeycac/datos/comprobantes` (carpetas fuera de la app, así un nuevo despliegue no las borra)
   - `AGENT_API_KEY`, `AGENT_WEBHOOK_URL` (cuando la IA de WhatsApp esté lista; `docs/api-asistente.md`)
   - `NEXT_PUBLIC_SITE_URL=https://cafeycacaojoseantonio.pe`
4. cPanel → **Setup Node.js App**: versión 22, raíz `app`, URL del dominio, archivo de inicio `server.mjs`, modo producción. Cargar las mismas variables. Reiniciar.
5. Primer ingreso en `/admin`: usuario a elección (ej. `ingeniero`) + `ADMIN_PASSWORD` → queda como superusuario. **Crear de inmediato un segundo superusuario** (ej. la gerencia).

Actualizar después: subir cambios, `npm ci && npm run build`, reiniciar la app en cPanel. Las migraciones nuevas se aplican solas.

## 2.1 Subdominio del panel y app instalable
1. cPanel → **Dominios** → crear `panel.cafeycacaojoseantonio.pe`.
2. Setup Node.js App: agregar ese subdominio a la misma app (o una segunda URL de la app con la misma raíz `app`).
3. cPanel → **SSL/TLS Status** → ejecutar **AutoSSL** para el subdominio.
4. En `.env`: `PANEL_HOST=panel.cafeycacaojoseantonio.pe` y reiniciar la app.
   - `panel.…/` abre el panel; `cafeycacaojoseantonio.pe/admin` redirige al subdominio; el resto de la web no se ve en `panel.`.
   - Sin `PANEL_HOST`, el panel sigue en `/admin` (como en la PC).
5. **Instalar como app:** abrir `https://panel.cafeycacaojoseantonio.pe` →
   - Celular Android (Chrome): menú ⋮ → **Instalar aplicación**.
   - iPhone (Safari): Compartir → **Agregar a pantalla de inicio**.
   - PC (Chrome/Edge): ícono de instalar en la barra de direcciones.
   Queda con el logo y se abre sin barra del navegador.

## 3. Respaldo diario
- Script: `web/scripts/respaldo.sh` → `~/respaldos/AAAA-MM-DD_HHMM/` con `base.dump`, `fotos.tar.gz`, `comprobantes.tar.gz`. Guarda 14 días (`KEEP_DAYS`).
- cPanel → **Trabajos de cron**, todos los días a las 03:00:
  `0 3 * * * /bin/bash $HOME/app/scripts/respaldo.sh >> $HOME/respaldos/respaldo.log 2>&1`
- Revisar `~/respaldos/respaldo.log` la primera semana. **Una vez al mes**, descargar la última carpeta a otro lugar (Drive o la PC): si el servidor se pierde, los respaldos de adentro también.

### Restaurar
1. Detener la app (Setup Node.js App → Stop).
2. Base: `pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" ~/respaldos/<fecha>/base.dump`
3. Fotos: `tar -xzf ~/respaldos/<fecha>/fotos.tar.gz -C "$UPLOADS_DIR"` (igual con comprobantes y `VOUCHERS_DIR`).
4. Iniciar la app.

## 4. Acceso de emergencia (superusuario olvidó su clave)
Por SSH en `~/app` (lee `DATABASE_URL` del `.env`):
```
npm run superusuario -- ingeniero "ContraseñaNueva123"
```
Crea el usuario o le pone esa clave y el rol de superusuario, y cierra sus sesiones abiertas. Cambiar la clave después en Mi cuenta.
En la PC de desarrollo (PGlite) detener antes `npm run dev`.

## 5. Producción actual: VPS Hostinger (desde 10/12/2026)
El cPanel de AQP no ejecuta Node, así que el panel corre en el VPS de Hostinger (el mismo de n8n).
- **Docker Manager → proyecto `cafe-panel`**, creado con «Componer desde URL» usando `deploy/vps-compose.yaml`: Postgres 17 (`db`) + `app` (node:22), que clona GitHub y compila `main` al arrancar (`deploy/arranque.sh`). HTTPS lo da el Traefik de n8n.
- **Actualizar el panel:** subir a `main` y pulsar *Más acciones → Reiniciar* en `cafe-panel`. Tarda unos 5 min. Si cambia `deploy/arranque.sh`, primero ejecuta `cd /src && git fetch --depth 1 origin main && git reset --hard origin/main` en la Terminal del contenedor app; si no, se aplica en el reinicio siguiente.
- **Si falla la compilación,** el panel muestra el registro en vez de la web (`/data/arranque.log`).
- **«Entorno» de Hostinger no se guarda:** `SESSION_SECRET` se genera en `/data/session_secret`. Para crear o recuperar superusuarios, usa la Terminal del contenedor app: `cd /src/web && node scripts/reset-superusuario.mjs <usuario> "<clave>"`.
- **Claves de la IA:** van en `/data/claves.env`, que `arranque.sh` lee al iniciar. En la Terminal del contenedor app:
  ```
  cat > /data/claves.env <<'FIN'
  CHAT_WEBHOOK_URL='...'
  CHAT_WEBHOOK_KEY='...'
  AGENT_API_KEY='...'
  AGENT_WEBHOOK_URL=''
  FIN
  chmod 600 /data/claves.env
  ```
  Luego, *Reiniciar* (la primera vez, dos veces). El archivo no entra en el respaldo diario.
- **Respaldos:** son automáticos cada día después de las 03:00 (hora de Lima) en `/data/respaldos`, y se guardan 14 días (registro en `/data/respaldos.log`). Se descargan desde Ajustes → Respaldos (solo superusuario). Para restaurarlos, sigue la §3.
- **Borrar datos de prueba:** usa la Terminal del contenedor `db` y `psql -U cafe -d cafe`.
