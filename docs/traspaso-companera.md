# Guía de traspaso: qué se hizo y cómo seguir

**Fecha:** 10/12/2026 (actualizada con la publicación del panel)
**De:** Raiza (panel de administración)
**Para:** quien sigue con el **diseño de la web pública** y la **IA de WhatsApp**.

Esta guía está pensada para alguien que **no vio nada** de lo que se hizo en el panel. Léela completa una vez antes de tocar el código. Si algo no queda claro, pregunta antes de cambiarlo.

---

## Índice
1. Qué es el proyecto
2. Qué se hizo (resumen)
3. Antes de empezar: actualizar tu PC paso a paso
4. Cómo está organizado el código
5. El panel de administración, pantalla por pantalla
6. Cómo funcionan el stock, las ventas y los pagos
7. Lo que NO debes romper
8. Lo que sí puedes cambiar (diseño)
9. Reglas del negocio que aplican también al diseño
10. La IA de WhatsApp: cómo conectarla
11. Hosting: el panel ya está en línea
12. Cómo trabajar en equipo con git
13. Problemas comunes y soluciones
14. Pendientes
15. Documentos de referencia

---

## 1. Qué es el proyecto
- Es la web de **Café y Cacao José Antonio** (Agroindustrias José Antonio, Chiclayo).
- Tiene dos partes:
  - **La web pública:** inicio, historia, tienda, cultura del café, etc. La ve cualquier cliente.
  - **El panel de administración (`/admin`):** solo para el personal (ingeniero, administradores y vendedores).
- **Tecnología:**

  | Pieza | Para qué |
  |---|---|
  | **Next.js 16** (App Router) | El framework de la web. Ojo: la versión 16 tiene reglas nuevas; ver `web/AGENTS.md`. |
  | **Tailwind CSS** | Los estilos. |
  | **Drizzle ORM** | Habla con la base de datos. |
  | **PGlite** | La base de datos en tu PC. Es PostgreSQL dentro de un archivo, sin instalar nada. |
  | **PostgreSQL** | La base de datos en el hosting (cPanel). |
  | **sharp** | Convierte las fotos que se suben desde el panel. |

- Todo el código está en la carpeta **`web/`**. La documentación está en **`docs/`** y en los `.md` de la raíz.

---

## 2. Qué se hizo (resumen)
Pedido del ingeniero: que el panel estuviera completo para que el negocio funcione **sin depender de nosotras**.

| Parte | Qué se hizo |
|---|---|
| **Usuarios** | Cada persona tiene su usuario y contraseña. Hay 3 roles (superusuario, administrador, vendedor), opción "Recordarme" y botón "Ver" contraseña. |
| **Productos** | Crear y editar productos, fotos, presentaciones (250 g, 500 g…), precios y lotes desde el panel, sin tocar el código. |
| **Stock** | Inventario por presentación con historial de movimientos. Baja solo al vender. |
| **Ventas** | Registrar ventas en tienda o por WhatsApp, con nota de venta imprimible. |
| **Inicio y Ayuda** | Resumen del día y un manual dentro del panel según el rol. |
| **Pagos por verificar** | La IA de WhatsApp sube capturas de Yape, Plin o transferencia, y una persona aprueba o rechaza. |
| **API para la IA** | Direcciones (`/api/agente/...`) para que la IA consulte el catálogo, cree pedidos y envíe comprobantes. |
| **Hosting** | La web puede usar PostgreSQL, tiene respaldo diario, comando de emergencia, subdominio `panel.` y se puede instalar como app. |
| **Se quitó** | La sección **Mensajes** del panel, porque la página de Contacto se va a quitar. |

**No se cambió el diseño de la web pública.** Lo único que cambió para los clientes es que un producto con stock 0 aparece como agotado.

---

## 3. Antes de empezar: actualizar tu PC paso a paso
Haz esto **antes** de tocar cualquier archivo. Todos los comandos se escriben en la terminal (PowerShell o la de VS Code).

### Paso 1 — Guardar lo que tengas sin subir
Si hiciste cambios que aún no subiste:
```
git status
```
Si aparecen archivos modificados, guárdalos aparte:
```
git stash
```
(Al final los recuperas con `git stash pop`.)

### Paso 2 — Traer lo último de GitHub
```
git checkout main
git pull
```
Deberías ver el commit **"Panel en subdominio (PANEL_HOST) e instalable como app"** (o uno más nuevo) con `git log --oneline -3`.

### Paso 3 — Instalar las dependencias nuevas
Se agregaron paquetes nuevos, entre ellos `pg`, el conector de PostgreSQL.
```
cd web
npm install
```

### Paso 4 — Revisar tu archivo `web/.env.local`
Este archivo guarda las claves de tu PC. **Nunca se sube a git.**
- Si no lo tienes, copia `web/.env.example` y renómbralo a `.env.local`.
- Compáralo con `web/.env.example` y agrega lo que falte:

| Variable | Qué poner en tu PC |
|---|---|
| `ADMIN_PASSWORD` | Una clave que inventes tú (mínimo 8 caracteres). Solo sirve para el **primer** ingreso. |
| `SESSION_SECRET` | Un texto largo al azar. Genéralo con el comando de abajo. |
| `PAYMENT_WEBHOOK_SECRET` | Otro texto al azar (mismo comando). |
| `AGENT_API_KEY` | Otro texto al azar. Es la clave que usará tu n8n para hablar con la web. |
| `AGENT_WEBHOOK_URL` | Vacío, o la URL del Webhook de tu n8n cuando lo tengas. |
| `DATABASE_URL`, `UPLOADS_DIR`, `VOUCHERS_DIR`, `PANEL_HOST` | **Déjalas vacías** en tu PC. Son para el hosting. |

Comando para generar un texto al azar (córrelo una vez por cada clave):
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Paso 5 — Arrancar la web
```
npm run dev
```
Abre `http://localhost:3000`. Al arrancar, la base de datos se actualiza sola: se crean las tablas nuevas (usuarios, stock, fotos…). **No hay que correr nada a mano.**

### Paso 6 — Crear tu usuario del panel
1. Entra a `http://localhost:3000/admin`. Te va a mandar a la pantalla de inicio de sesión.
2. Escribe:
   - **Usuario:** el que quieras, en minúsculas y sin espacios (por ejemplo `dayyma`).
   - **Contraseña:** la que pusiste en `ADMIN_PASSWORD`.
3. Como tu base todavía no tiene usuarios, ese usuario queda como **superusuario de tu PC**. Desde ese momento `ADMIN_PASSWORD` ya no se usa para entrar: entras con tu usuario.
4. Recomendado:
   - Ve a **Mi cuenta** y cambia la contraseña por una definitiva.
   - Marca **Recordarme** al entrar, para no escribir la clave cada vez (dura 30 días).

**Importante:** cada PC tiene **su propia base de datos**. Los usuarios, ventas y productos de prueba de Raiza **no existen** en tu PC, ni los tuyos en la de ella. Es normal. En el hosting habrá una sola base, compartida por todos.

### Paso 7 — Recorrer el panel
Entra a cada pantalla del menú (ver sección 5) para conocerlo. Si quieres ver cómo lo ve un vendedor, ve a **Usuarios**, crea uno con rol "Vendedor" y entra con él en una ventana de incógnito.

### Paso 8 — Recuperar tus cambios (si hiciste `git stash`)
```
git stash pop
```
Si aparecen conflictos, **no los resuelvas a ciegas**: avisa a Raiza.

---

## 4. Cómo está organizado el código
```
web/
├─ src/
│  ├─ app/                    ← páginas (cada carpeta = una dirección)
│  │  ├─ page.tsx             ← INICIO de la web pública (tú)
│  │  ├─ tienda/, historia/, cultura/ …   ← web pública (tú)
│  │  ├─ contacto/            ← se va a quitar (ver sección 14)
│  │  ├─ admin/               ← PANEL (Raiza) — no tocar
│  │  ├─ api/agente/          ← API para la IA de WhatsApp — no tocar
│  │  └─ media/               ← sirve las fotos subidas desde el panel
│  ├─ components/             ← piezas visuales de la web pública (tú)
│  ├─ data/site.ts            ← textos de la web (tú)
│  ├─ data/catalogo.ts        ← catálogo inicial de 14 productos
│  ├─ db/                     ← base de datos — no tocar
│  ├─ lib/                    ← lógica (stock, ventas, pagos…) — no tocar
│  └─ proxy.ts                ← reglas de acceso por dirección — no tocar
├─ drizzle/                   ← migraciones de la base — no tocar
├─ public/img/                ← imágenes de la web pública (tú)
├─ public/panel/              ← íconos de la app del panel — no tocar
├─ scripts/                   ← respaldo y emergencia (hosting)
└─ server.mjs                 ← arranque en el cPanel
```

---

## 5. El panel de administración, pantalla por pantalla
**Dirección:** `localhost:3000/admin` en tu PC. En producción será `panel.cafeycacaojoseantonio.pe` (ver sección 11).

### Roles

| Rol | Quién | Qué puede hacer |
|---|---|---|
| **Superusuario** | El ingeniero (se recomiendan 2) | Todo, incluido crear usuarios. |
| **Administrador** | Gerencia o encargados | Todo menos administrar usuarios. |
| **Vendedor** | Personal de tienda | Vender, ver ventas y stock. Puede verificar pagos si se le da el permiso "Verifica pagos". |

### Pantallas

| Pantalla | Quién la ve | Qué hace |
|---|---|---|
| **Inicio** | Todos | Ventas de hoy y del mes, productos con stock bajo y aviso de pagos por verificar. |
| **Nueva venta** | Todos | Pantalla de caja: eliges productos, cantidad, molienda, canal (tienda o WhatsApp), método de pago (efectivo, Yape, Plin, POS, transferencia) y descuento. |
| **Ventas** | Todos | Lista con filtros por fecha, canal y estado, con totales. Cada venta tiene una nota imprimible. Se puede marcar como pagada, entregada o anularla (anular solo administradores). |
| **Pagos** | Super, admin y vendedores con permiso | Capturas que mandó la IA de WhatsApp, con revisiones automáticas. Botones **Aprobar** y **Rechazar**. El número amarillo del menú son los pagos pendientes. |
| **Productos** | Super y admin | Lista con filtros. Crear un producto, editar nombre, descripción, categoría, fotos (varias, la primera es la principal), presentaciones con precio, si el precio está validado, publicarlo u ocultarlo, y lotes (con puntaje solo si está validado). Borrar solo se puede si el producto no tiene ventas, y hay que escribir "BORRAR". |
| **Stock** | Super y admin | Registrar entradas (llegó mercadería), salidas (merma) y ajustes (conteo), y ver el historial de quién hizo qué y cuándo. |
| **Envíos** | Super y admin | Solo aparece si la tienda online está encendida (`web/src/lib/features.ts`). |
| **Configuración** | Super y admin | Datos de pago que da la IA (titular, Yape, Plin, cuentas, instrucciones) y estado de la conexión con la IA. |
| **Usuarios** | Solo super | Crear usuarios, cambiar rol, dar el permiso "Verifica pagos", cambiar clave y desactivar. No deja quitar al último superusuario. |
| **Mi cuenta** | Todos | Cambiar la propia contraseña. |
| **Ayuda** | Todos | Manual paso a paso según el rol. |

---

## 6. Cómo funcionan el stock, las ventas y los pagos
Esto es lo más delicado. Entiéndelo antes de tocar cualquier cosa que muestre productos.

### Stock
- Cada **presentación** (por ejemplo, Gourmet 250 g) tiene su propio stock.
- **Stock vacío (`null`)** = no se controla: siempre se puede vender.
- **Stock `0`** = **agotado**: la tienda no deja comprarlo y la IA lo ve como agotado.
- Cuando el stock llega al número de "stock bajo" (3 por defecto), aparece un aviso en Inicio.
- Cada cambio queda en el historial (tabla `stock_movements`).

### Cuándo baja y cuándo vuelve el stock
| Momento | Qué pasa con el stock |
|---|---|
| Se crea un pedido (web, tienda o IA) **sin pagar** | Nada. |
| El pedido queda **pagado** (en caja, en el panel o al aprobar una captura) | **Baja.** |
| Se **anula** un pedido que ya estaba pagado | **Vuelve.** |
| No alcanza el stock | El sistema **no deja** pagar ni aprobar, y avisa. |

### Estados de un pedido
`pendiente de pago` → `pago en revisión` (solo los de la IA) → `pagado` → `entregado`. En cualquier momento puede pasar a `anulado`.

### Canales de venta
- **Web:** la tienda online, si está encendida.
- **Tienda:** venta presencial.
- **WhatsApp:** venta registrada a mano por un vendedor.
- **WhatsApp (IA):** pedido creado por la IA.

---

## 7. Lo que NO debes romper

| Archivo o carpeta | Por qué no tocarlo |
|---|---|
| `web/src/db/schema.ts` y `web/drizzle/` | Son la estructura de la base. Si necesitas un campo nuevo, **avisa primero**. Nunca edites ni borres una migración que ya existe. |
| `web/src/db/seed.ts` | Crea los productos iniciales **solo si no existen**. Ya no sobrescribe lo que se edita en el panel. Si cambias `web/src/data/catalogo.ts`, solo afecta a productos **nuevos**. Para cambiar un producto que ya existe, se hace en el panel. |
| `web/src/lib/catalog.ts` | Decide si un producto se puede comprar: **disponible y (sin control de stock o stock > 0)**. La tienda y la IA dependen de esto. |
| `web/src/lib/orders.ts`, `sales.ts`, `payments-review.ts`, `products-admin.ts`, `staff.ts`, `admin-auth.ts`, `agent.ts`, `media.ts`, `vouchers.ts` | Lógica de stock, ventas, pagos, usuarios y archivos. Si se rompen, el inventario y los pagos salen mal. |
| `web/src/proxy.ts` | Protege `/admin`, maneja el subdominio del panel y apaga las secciones desactivadas. Corre en **todas** las direcciones: no le agregues cosas. |
| `web/src/app/admin/**` | Todo el panel. |
| `web/src/app/api/agente/**` | La API de la IA. Si quieres cambiar cómo responde, avisa primero, porque se rompe el contrato con n8n. |
| `web/src/app/media/` | Entrega las fotos subidas desde el panel. |
| `public/panel/` | Íconos de la app del panel. |
| `web/next.config.ts` | Tiene el límite de 40 MB para subir fotos y la configuración de `pg` y PGlite. |

**Si algo de esto te estorba para el diseño, avisa y lo vemos juntas.** No lo cambies "para probar".

---

## 8. Lo que sí puedes cambiar (diseño)
- Todas las páginas públicas: `web/src/app/page.tsx` (inicio), `tienda/`, `historia/`, `cultura/`, etc.
- `web/src/components/`, los estilos (`web/src/app/globals.css`) y las clases de Tailwind.
- Los textos de `web/src/data/site.ts`.
- Las imágenes de `web/public/img/`. No borres las que usa el catálogo sin revisar `catalogo.ts`.
- Quitar la página de Contacto (ver sección 14).

### Cómo leer productos en el diseño
- **Usa las funciones de `web/src/lib/catalog.ts`.** No leas `data/catalogo.ts` directamente: los productos editados en el panel están en la **base**, no en ese archivo.
- **Fotos:** `product.image` puede ser una ruta de `/img/...` (las originales) o de `/media/....webp` (subidas desde el panel). El diseño debe funcionar con las dos. Las del panel miden 1600 px de ancho, en WebP.
- **Agotado o no disponible:** muéstralo como no disponible y sin botón de compra.
- **Precio no validado** (`priceValidated = false`): pon la etiqueta "precio referencial".
- **Precio `null`:** "precio por confirmar". No inventes un precio.
- **Lote:** el puntaje SCA solo se muestra si el lote está validado.

---

## 9. Reglas del negocio que aplican también al diseño
(Vienen de `CLAUDE.md` y de la especificación del ingeniero.)
1. Manda la **especificación v1.0** del ingeniero (`docs/Especificacion_Web_Agroindustrias_Jose_Antonio_v1.docx`) y su maqueta (`docs/maqueta-ingeniero.jpg`).
2. **No publicar precios, orígenes ni puntajes sin validar.** El puntaje es **por lote**, no de la marca.
3. **No nombrar productores, asociaciones ni cooperativas.**
4. Toda imagen o video histórico hecho con IA lleva el rótulo **"recreación histórica"**.
5. **No alterar el rostro del abuelo** (logo y fotos).
6. El diseño debe verse **proporcional a cualquier tamaño y zoom**, sin desbordes. Prueba siempre a 375 px de ancho (celular) y con zoom de 200 %.
7. El **video de historia nunca se reproduce solo.**
8. Las fotos libres llevan crédito (`docs/creditos-fotos.md`).
9. **Una fase a la vez:** pruebas y visto bueno antes de pasar a la siguiente.

---

## 10. La IA de WhatsApp: cómo conectarla
**El contrato técnico completo está en `docs/api-asistente.md`. Léelo entero.** Aquí va la explicación paso a paso.

### Idea general
```
Cliente ─WhatsApp─► IA (n8n) ─API─► Web ◄─ Persona en el panel (/admin/pagos)
                       ▲                         │
                       └──── aviso (webhook) ◄───┘
```
- **La IA:** atiende, consulta el catálogo, crea el pedido, da los datos de pago, recibe la captura y la sube a la web.
- **La persona:** revisa la captura y la cuenta de Yape o del banco, y aprueba o rechaza.
- **La web:** le avisa a la IA el resultado, y la IA le responde al cliente.

**La IA nunca confirma un pago por su cuenta.** Una captura se puede falsificar; el abono en la cuenta no.

### Paso 1 — La clave
- Genera una clave con el comando de la sección 3 y ponla en `AGENT_API_KEY` de tu `.env.local`. Reinicia `npm run dev`.
- En n8n, cada nodo HTTP Request lleva la cabecera:
  `Authorization: Bearer <la misma clave>`
- Sin la clave, la web responde `401`.

### Paso 2 — Las llamadas, en orden

| # | Cuándo | Llamada | Qué devuelve |
|---|---|---|---|
| 1 | El cliente pregunta qué hay o cuánto cuesta | `GET /api/agente/catalogo` | Productos, presentaciones con `id`, precio, stock y **datos de pago** |
| 2 | El cliente decide comprar | `POST /api/agente/pedidos` (JSON) | Código del pedido `JA-XXXXX` y total. **Guarda el código en la conversación.** |
| 3 | El cliente manda la captura | `POST /api/agente/pedidos/{codigo}/comprobante` (form-data con la imagen y lo que leyó la IA) | `pago_en_revision` |
| 4 | Para saber cómo va | `GET /api/agente/pedidos/{codigo}` | Estado y motivo de rechazo, si lo hay |
| 5 | El cliente se arrepiente (sin pagar) | `POST /api/agente/pedidos/{codigo}/anular` | `anulado` |

Ejemplo del paso 2:
```json
{ "cliente": { "nombre": "Ana Pérez", "celular": "987654321" },
  "items": [ { "presentacionId": "<id del catálogo>", "cantidad": 2, "molienda": "molido" } ],
  "nota": "Recoge el sábado" }
```
- Si el producto tiene **moliendas**, hay que mandar `molienda` (`grano` o `molido`). Si falta, la web responde `422` con un mensaje claro que la IA puede repetirle al cliente.
- En el paso 3, los campos `monto`, `operacion`, `destinatario`, `fecha` y `banco` son opcionales, pero mientras más lea la IA, mejor revisa el panel (compara el monto, detecta números de operación repetidos y pagos a otra cuenta).

### Paso 3 — Recibir los avisos de la web
1. En n8n crea un nodo **Webhook** (POST) y copia su URL en `AGENT_WEBHOOK_URL`. Reinicia `npm run dev`.
2. La web manda un JSON como este:
   ```json
   { "evento": "pago_aprobado", "codigo": "JA-ABCDE", "fecha": "..." }
   ```
   Los eventos son:
   - `pago_aprobado`: confirmar al cliente.
   - `pago_rechazado`: trae `motivo`; explicárselo al cliente y pedirle otra captura.
   - `pedido_anulado`: trae `motivo`.
3. **Seguridad:** cada aviso trae la cabecera `X-Firma`. Es el HMAC-SHA256 (en hex) del cuerpo, calculado con `AGENT_API_KEY`. En n8n, compruébala con un nodo Crypto (HMAC, SHA256, hex). Si no coincide, ignora el aviso.
4. Si un aviso no llega, la IA puede consultar el estado (llamada 4).

### Qué debe decir y qué no la IA
- ✅ "Recibimos tu comprobante, lo estamos verificando y te confirmamos."
- ❌ "Tu pago está confirmado" (antes del aviso `pago_aprobado`).
- Los precios salen **solo** del catálogo. Si `precio` es `null`: "precio por confirmar". Si `precioValidado` es `false`: "precio referencial".
- Si el producto está agotado: ofrecer otra presentación o pasar la conversación a una persona.
- No nombrar productores ni cooperativas. No dar puntajes que no vengan del catálogo.

### Cómo probar en tu PC
1. Con `npm run dev` corriendo, llama desde Postman o n8n a `http://localhost:3000/api/agente/catalogo` con la cabecera de la clave.
2. Crea un pedido, sube una imagen cualquiera como comprobante y revisa `http://localhost:3000/admin/pagos`. Ahí debe aparecer, con las revisiones automáticas.
3. Aprueba el pago y revisa que llegue el aviso a tu Webhook de n8n.
4. Si tu n8n está en internet y la web en tu PC, n8n no puede llamar a `localhost`. Para probar desde fuera usa un túnel (por ejemplo ngrok), o prueba con n8n instalado en tu PC.

---

## 11. Hosting: el panel ya está en línea
**Actualizado el 10/12/2026.** El panel ya está publicado y funcionando:
**https://panel.cafeycacaojoseantonio.pe**
- **Dónde corre:** en el VPS de Hostinger (el mismo de n8n), no en el cPanel de AQP, porque el cPanel no puede ejecutar Node. Está en *Docker Manager → proyecto `cafe-panel`*: una base PostgreSQL y la app. La app descarga este repositorio de GitHub y lo compila sola al arrancar.
- **Cómo llega un cambio al panel en línea:** se sube a `main` en GitHub y alguien pulsa *Más acciones → Reiniciar* en `cafe-panel`. Tarda unos 5 minutos. Si subes algo que rompe la compilación, el panel en línea muestra el error en vez de la web, así que **compila en tu PC (`npm run build`) antes de subir.**
- **La web principal** (`cafeycacaojoseantonio.pe`) sigue siendo la página antigua de AQP. Tu tienda (`/tienda`) usa **la misma base de datos** que el panel: lo que se cargue en el panel (productos, fotos, precios, «Publicado») aparecerá solo en la tienda cuando se publique tu parte en ese mismo servidor.
- **Respaldos:** se hacen solos cada día y el superusuario los descarga desde *Ajustes → Respaldos*.
- **Usuarios en línea:** `raiza` y `joseantonio` (superusuarios). Las claves no van en git; pídeselas a Raiza.
- Los detalles técnicos están en **`docs/despliegue.md` §5**.
- **Se puede instalar como app** en Android, iPhone y PC (lo explica *Ayuda → Usarlo en el celular*).

### Cambios del panel del 10/12/2026 (para que no te sorprendan)
- **Menú en 5 grupos:** Inicio · Vender · Productos · Ajustes · Ayuda, con un submenú debajo (`web/src/app/admin/(panel)/panel-nav.tsx`).
- **Inicio según el rol:** el vendedor ve botones grandes; el jefe ve el resumen y «Productos sin terminar».
- **Caja «Qué le falta»** en cada producto: descripción, foto, tamaño con precio y publicado (`web/src/lib/product-checklist.ts`).
- **Textos:** el panel dice «tamaño» en vez de «presentación». En la base de datos siguen llamándose `presentations`; no cambies los nombres en el código.
- **Páginas** en la lista de Productos (10 por página) y en Nueva venta (8 por página).
- **Miniaturas** de producto en todas las listas, y **vista previa** al subir fotos.
- **Ticket de venta** nuevo en `/admin/ticket/[código]`: ticketera de 58 u 80 mm, A5, A4 o Carta, más una «Orden de preparación» sin precios.
- **Ayuda** reescrita en guías paso a paso.

---

## 12. Cómo trabajar en equipo con git
1. **Nunca trabajes directo en `main`.** Crea una rama para cada tarea:
   ```
   git checkout main
   git pull
   git checkout -b diseno-inicio
   ```
2. Haz commits pequeños, con mensajes claros en español: `git add .` y luego `git commit -m "Inicio: nueva sección de productos"`.
3. Antes de subir, revisa que no haya errores:
   ```
   cd web
   npm run lint
   npm run build
   ```
4. Sube tu rama con `git push -u origin diseno-inicio` y abre un **Pull Request** en GitHub para que Raiza lo revise.
5. **Nunca subas:** `.env.local`, la carpeta `web/.data/` (tu base, fotos y comprobantes de prueba), claves, contraseñas ni fotos de clientes. El `.gitignore` ya los excluye; no lo cambies.
6. Al terminar algo importante, agrega una línea con la fecha en `ESTADO.md`.
7. Antes de empezar cada día, haz `git pull` en `main` para traer lo último.

---

## 13. Problemas comunes y soluciones

| Problema | Solución |
|---|---|
| Error de que falta una columna o tabla | Detén `npm run dev` (Ctrl + C) y vuelve a arrancarlo. Las migraciones se aplican al iniciar. |
| `Cannot find module 'pg'` (o de otro paquete) | Corre `npm install` dentro de `web/`. |
| "Usuario o contraseña incorrectos" en el primer ingreso | Revisa que `ADMIN_PASSWORD` esté en `web/.env.local` y reinicia `npm run dev`. Si ya creaste un usuario antes, entra con ese. |
| Olvidé mi contraseña | Detén `npm run dev` y, en `web/`, corre `npm run superusuario -- tuusuario "ClaveNueva123"`. |
| La base dice que está ocupada o bloqueada | Solo puede haber un `npm run dev` abierto. Cierra las otras terminales. |
| Quiero empezar con la base limpia | Detén la web y borra la carpeta `web/.data/pglite`. Al arrancar se crea de nuevo, con los 14 productos. Se pierden tus usuarios y ventas de prueba. |
| Cambié `data/catalogo.ts` y no se ve el cambio | El seed ya no sobrescribe. Edita el producto en el panel, o borra la base local (fila anterior). |
| La API responde 401 | Falta la cabecera `Authorization: Bearer …` o la clave no coincide con `AGENT_API_KEY`. Reinicia después de cambiar `.env.local`. |
| El aviso a n8n no llega | Revisa `AGENT_WEBHOOK_URL` y que n8n pueda recibir desde tu PC. Mientras tanto, consulta el estado con la llamada 4. |
| Conflictos en `git pull` | No borres nada a ciegas: avisa a Raiza. |

---

## 14. Pendientes

| Pendiente | Quién |
|---|---|
| Mejorar el diseño de la página de inicio y de las pantallas principales (lo conversado con el ingeniero y su maqueta) | Tú |
| Quitar la página de **Contacto** (`web/src/app/contacto/` completa) y sus enlaces del menú y del pie de página | Tú |
| Después de quitar Contacto, borrar la tabla `messages` con una migración | Raiza (avísale cuando lo quites) |
| Conectar la IA de WhatsApp (sección 10) | Tú (o quien haga la IA) |
| ~~Publicar el panel, crear 2 superusuarios y programar el respaldo~~ Hecho el 10/12/2026 en el VPS | Raiza |
| Publicar tu tienda en el dominio principal (mismo servidor y misma base) cuando termines | Tú + Raiza |
| ~~Manual detallado para el ingeniero y los dueños~~ Hecho el 13/12/2026; pídele el PDF a Raiza (la Parte C es para ti) | Raiza |
| Más adelante, en el panel: artículos de Cultura editables, exportar a Excel, datos del negocio editables | Raiza |

---

## 15. Documentos de referencia

| Tema | Archivo |
|---|---|
| Reglas generales y tabla de documentos | `CLAUDE.md` |
| Estado actual y siguiente paso | `ESTADO.md` |
| Fases del trabajo | `PLAN.md` |
| Decisiones tomadas | `DECISIONES.md` |
| Errores ya resueltos | `ERRORES.md` |
| API de la IA (contrato técnico) | `docs/api-asistente.md` |
| Despliegue, respaldo y emergencia | `docs/despliegue.md` |
| Especificación del ingeniero | `docs/Especificacion_*.docx` |
| Maqueta del ingeniero | `docs/maqueta-ingeniero.jpg` |
| Catálogo oficial | `docs/catalogo-oficial.md` |
| Sistema visual (colores, tipografía) | `DESIGN.md` |
| Qué está encendido o apagado (tienda, regalos) | `web/src/lib/features.ts` |
| Reglas de Next 16 | `web/AGENTS.md` |
