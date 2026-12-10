# Traspaso: lo que se hizo en el panel (Fase 7) y cómo seguir

Fecha: 10/12/2026. Este documento es para quien siga con **el diseño de la web pública** y con **la IA de WhatsApp**. Explica qué se hizo, qué no se debe romper y por dónde empezar.

---

## 1. Resumen en 30 segundos
- El **panel `/admin`** quedó completo: usuarios con roles, productos con fotos, stock, ventas en tienda, pagos por verificar, configuración y ayuda.
- La web ya funciona con **PostgreSQL** (para el hosting cPanel) y sigue usando **PGlite** en la PC si no hay `DATABASE_URL`.
- Hay una **API para la IA de WhatsApp** (`/api/agente/...`). La IA vende y recibe capturas de pago, pero **una persona aprueba cada pago** en el panel.
- **No se tocó el diseño público**, salvo una regla: un producto con stock 0 aparece como agotado.

---

## 2. Cómo levantar el proyecto
```
cd web
npm install
npm run dev
```
- Copia `web/.env.example` a `web/.env.local` y llena las variables. Las claves **nunca** van al repo.
- **Primer ingreso a `/admin/ingresar`:** si todavía no hay usuarios, escribe cualquier usuario y la contraseña `ADMIN_PASSWORD`. Ese usuario queda como superusuario.
- **Después de un `git pull` que traiga migraciones nuevas:** reinicia `npm run dev`. La base se guarda en memoria y las migraciones solo se aplican al arrancar.

---

## 2.1 Antes de empezar: traer lo último y entrar al panel (paso a paso)
1. **Guarda tu trabajo** si tienes cambios sin subir: `git stash` (luego los recuperas con `git stash pop`).
2. **Trae lo último:**
   ```
   git checkout main
   git pull
   ```
3. **Instala lo nuevo** (ahora se usan `pg` y `sharp`):
   ```
   cd web
   npm install
   ```
4. **Revisa tu `web/.env.local`.** Compáralo con `web/.env.example` y agrega las líneas que te falten:
   - `ADMIN_PASSWORD=` → una clave tuya, que inventas tú (mínimo 8 caracteres).
   - `SESSION_SECRET=` → si no la tienes, genera una con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - `AGENT_API_KEY=` → genera otra igual. Es la que usará tu n8n.
   - `DATABASE_URL`, `UPLOADS_DIR`, `VOUCHERS_DIR`, `AGENT_WEBHOOK_URL` → déjalas **vacías** en tu PC.
5. **Arranca:** `npm run dev`. Al iniciar se aplican solas las migraciones nuevas de la base. Tus productos de prueba se mantienen.
6. **Crea tu superusuario.** Entra a `http://localhost:3000/admin/ingresar`:
   - Usuario: el que quieras (por ejemplo, tu nombre en minúsculas).
   - Contraseña: la de `ADMIN_PASSWORD`.

   Como tu base todavía no tiene usuarios, ese queda como **superusuario de tu PC**. Desde ese momento `ADMIN_PASSWORD` ya no se usa para entrar.
7. **Prueba el panel:** marca "Recordarme" para no volver a escribir la clave. Si quieres probar el rol vendedor, crea uno en **Usuarios**.
8. **Si olvidas la clave:** detén `npm run dev` y ejecuta `npm run superusuario -- tuusuario "ClaveNueva123"`.

**Cada PC tiene su propia base**: los usuarios de Raiza no existen en la tuya, ni los tuyos en la de ella. En el hosting habrá una sola base y el ingeniero le creará a cada una su usuario. Las claves **nunca** se escriben en el repo.

## 3. Reglas del proyecto (vienen de `CLAUDE.md`, siguen vigentes)
- Manda la especificación v1.0 del ingeniero (`docs/Especificacion_*.docx`).
- No publicar precios, orígenes ni puntajes sin validar. El puntaje es por lote, no de la marca.
- No nombrar productores, asociaciones ni cooperativas.
- Toda imagen o video histórico hecho con IA lleva el rótulo "recreación histórica". No alterar el rostro del abuelo.
- El diseño debe verse proporcional a cualquier tamaño y zoom. El video de historia nunca se reproduce solo.
- Trabajar una fase a la vez, con pruebas y visto bueno antes de pasar a la siguiente.

---

## 4. Lo que NO hay que romper (importante para el diseño)

| No tocar sin avisar | Por qué |
|---|---|
| `web/src/db/schema.ts` y la carpeta `web/drizzle/` | Son la estructura de la base. Si cambias el esquema, genera una migración nueva con `npx drizzle-kit generate --name algo`. **Nunca** edites una migración vieja. |
| `web/src/lib/catalog.ts` | Ahí está la regla de qué se puede comprar: `disponible` **y** (stock sin control **o** stock > 0). La tienda y la IA dependen de ella. |
| `web/src/lib/orders.ts`, `sales.ts`, `payments-review.ts` | Bajan y devuelven el stock al pagar o anular. Si se rompen, el inventario sale mal. |
| `web/src/db/seed.ts` | Solo crea los productos que todavía no existen (`onConflictDoNothing`). **No** debe volver a sobrescribir lo que se editó en el panel. Si cambias `web/src/data/catalogo.ts`, solo afecta a productos nuevos. |
| `web/src/proxy.ts` | Protege `/admin`, las rutas de la tienda apagada y el subdominio `panel.` (`PANEL_HOST`). Corre en **todas** las rutas: no le agregues lógica pesada. |
| `public/panel/` y `src/app/admin/manifest.webmanifest` | Íconos y manifiesto para instalar el panel como app. No usar para la web pública. |
| `web/src/app/admin/**`, `web/src/app/api/agente/**` | Son el panel y la API. |
| Imágenes de productos | Ahora pueden venir del panel: se guardan en `UPLOADS_DIR` y se sirven en `/media/<archivo>.webp`. En `products.image` puede haber una ruta de `/media/...` o una de `/public`. El diseño debe aceptar las dos. |

### Lo que sí se puede cambiar libremente
- Todas las páginas públicas: `web/src/app/page.tsx` (inicio), `tienda`, `historia`, `cultura`, etc., sus componentes y los estilos (`globals.css`, Tailwind).
- Los textos de `web/src/data/site.ts`.
- **Contacto:** se va a quitar. Cuando se quite la página `web/src/app/contacto/` (incluido `actions.ts`), avisa: en ese momento se borra la tabla `messages` con una migración. El panel ya no tiene la sección Mensajes.

### Cosas que el diseño debe respetar con los datos nuevos
- **Producto agotado** (stock 0): debe mostrarse como no disponible, sin botón de comprar.
- **Precio no validado** (`priceValidated = false`): mostrar "precio referencial".
- **Lote validado:** el puntaje SCA solo se muestra si el lote está marcado como validado en el panel.
- **Fotos:** el panel convierte cada foto a WebP de 1600 px de ancho. La primera foto es la principal.
- Antes de subir cambios, revisa que todo se vea bien a 375 px de ancho y con zoom.

---

## 5. Qué tiene el panel (para conocerlo)

| Pantalla | Quién la ve | Qué hace |
|---|---|---|
| Inicio | todos | Ventas del día y del mes, stock bajo, pagos por verificar |
| Nueva venta | todos | Venta en tienda o por WhatsApp; baja el stock al pagar |
| Ventas | todos | Lista con filtros y totales, y nota de venta imprimible |
| Pagos | super, admin y vendedores con el permiso "Verifica pagos" | Capturas enviadas por la IA; aprobar o rechazar |
| Productos | super y admin | Crear y editar productos, fotos, presentaciones, precios y lotes |
| Stock | super y admin | Entradas, salidas, ajustes e historial |
| Configuración | super y admin | Datos de pago (Yape, Plin, cuentas) y estado de la conexión con la IA |
| Usuarios | super | Crear trabajadores, cambiar roles y claves, desactivar |
| Mi cuenta / Ayuda | todos | Cambiar la propia clave; manual según el rol |

- **Roles:** `super` (el ingeniero) puede todo; `admin` maneja el negocio; `vendedor` vende.
- **Stock:** `null` significa que no se controla el stock de ese producto; `0` significa agotado. Baja cuando el pedido queda **pagado** y vuelve si se **anula**.

---

## 6. La IA de WhatsApp: cómo conectarla
**El contrato completo está en `docs/api-asistente.md`. Léelo primero.** Lo esencial:

1. **Clave de acceso:** genera una con
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   Ponla en `AGENT_API_KEY` (en el `.env` del servidor) y en n8n. Cada llamada lleva la cabecera `Authorization: Bearer <clave>`.
2. **El flujo de una venta:**
   - `GET /api/agente/catalogo` → productos, precios, stock y datos de pago.
   - `POST /api/agente/pedidos` → crea el pedido y devuelve un código `JA-XXXXX`, que la IA debe guardar en la conversación.
   - El cliente manda la captura → `POST /api/agente/pedidos/{codigo}/comprobante` (imagen más lo que la IA leyó: monto, número de operación, destinatario, fecha).
   - La IA le dice al cliente **"lo estamos verificando"**, nunca "pagado".
   - Una persona aprueba o rechaza en `/admin/pagos`.
   - La web avisa a la IA con un POST a `AGENT_WEBHOOK_URL` (por ejemplo, un Webhook de n8n). Los eventos son `pago_aprobado`, `pago_rechazado` (con motivo) y `pedido_anulado`.
3. **Verificar los avisos:** cada aviso trae la cabecera `X-Firma` = HMAC-SHA256 del cuerpo, calculado con la misma clave. Si la firma no coincide, el aviso se ignora.
4. **Si el cliente desiste:** `POST /api/agente/pedidos/{codigo}/anular`. Solo funciona si el pedido todavía no está pagado.
5. **Reglas para la IA:**
   - Solo usar precios que vengan del catálogo.
   - Si el precio es `null` o el producto está agotado, ofrecer otra opción o pasar la conversación a una persona.
   - Si `precioValidado` es `false`, decir "precio referencial".
   - No nombrar productores ni cooperativas.

### Probar en tu PC
- Pon `AGENT_API_KEY=` (cualquier clave de 32 o más caracteres) en `web/.env.local` y reinicia `npm run dev`.
- Para que la web pueda enviarle avisos a tu n8n, pon `AGENT_WEBHOOK_URL=https://tu-n8n/webhook/...`.
- Haz las llamadas con Postman o n8n a `http://localhost:3000/api/agente/...` y revisa el resultado en `/admin/pagos`.

---

## 7. Hosting (lo hace el ingeniero, para que lo sepas)
- Todo está explicado en `docs/despliegue.md`: base PostgreSQL en el cPanel, `server.mjs`, variables de entorno, respaldo diario (`scripts/respaldo.sh`) y el comando de emergencia `npm run superusuario`.
- Variables nuevas (ver `web/.env.example`): `DATABASE_URL`, `UPLOADS_DIR`, `VOUCHERS_DIR`, `AGENT_API_KEY`, `AGENT_WEBHOOK_URL`.

---

## 8. Cómo trabajar juntas sin pisarnos
- Trabaja en tu propia rama (`git checkout -b diseno-inicio`) y abre un Pull Request. No subas directo a `main`.
- Antes de abrir el PR, corre `npm run lint` y `npm run build`.
- Si necesitas un dato nuevo en la base (un campo, una tabla), avisa primero, porque afecta al panel.
- No subas al repo `.env.local`, la carpeta `.data/`, fotos de clientes ni claves.
- Al terminar algo, anótalo en `ESTADO.md` con la fecha.

## 9. Pendientes conocidos
- Quitar Contacto (diseño) → luego borrar la tabla `messages` (panel).
- Conectar la IA de WhatsApp (sección 6).
- Mejoras de diseño de la página de inicio: las que se conversaron con el ingeniero.
- Para más adelante, en el panel: artículos de Cultura editables, exportar a Excel, datos del negocio editables.
