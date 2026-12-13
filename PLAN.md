# Plan (aprobado 01/12/2026)
Una fase a la vez: pruebas, commit, visto bueno y recién la siguiente. El asistente IA va al final y lo integra un compañero: no tocarlo.

## Fase 0 — Preparación 🟢
- [x] Respaldar `web/.data` en `respaldos/` e iniciar Git con un primer commit (`.gitignore` ya excluye `.env*` y `.data`).
- [x] Next.js 16.4.2 → 16.4.6 y `npm audit fix` (04/12/2026).
- [x] Crear `PLAN.md` con estas fases en casillas y `docs/preguntas-ingeniero.md` con las 21 preguntas.

## Fase 1 — Datos del catálogo 🟡
- [x] `web/src/db/schema.ts`: ampliar `products` (código `CAF-001`, categoría cafe/cacao/chocolate/otros, slug, descripción, características, `published`) y crear `product_presentations` (etiqueta, `priceCents` **nullable**, `validated`, disponible) y `lots` (código, producto, origen, variedad, puntaje, `validated`).
   - `priceCents` de `products` pasa a legado para v2; los pedidos antiguos no se tocan.
- [x] Migración con `npm run db:generate` (aditiva). Nueva semilla con upsert: la actual solo corre si la tabla está vacía, y la BD ya tiene datos.
- [x] Cargar `docs/catalogo-oficial.md`: 11 precios conocidos sin validar, 16 sin precio. León XIV y regalos con `published=false`.
- [x] `web/src/lib/catalog.ts`: consultas públicas únicas para tienda, portada y asistente. Precio nulo → "Precio por confirmar"; nunca se inventa. Lote o puntaje sin validar no se muestra.
- [x] `/api/catalogo` y `live-catalog.tsx`: servir solo lo publicado.

## Fase 2 — Correcciones y ocultamientos 🟢
- [x] Quitar "Jaén" (→ San Ignacio) y el "85" como dato de marca: `layout.tsx`, `hero.tsx`, `page.tsx`. El bloque del 85 gigante pasa a mostrar origen y lema.
- [x] Quitar notas y perfiles de taza inventados; "orgánico" solo en 01–07 y sujeto a certificado; no en minitabletas; quitar "Quillabamba" hasta confirmar.
- [x] Interruptor `web/src/lib/features.ts`: `shop:false`, `gifts:false`, `menu:false`. Con `shop:false`: sin carrito, y `/pedido` (nuevo), `/pago-prueba` y su webhook dan 404 **en servidor**; las acciones de crear pedido también rechazan.
- [x] Panel: dejar productos (precio por presentación, disponibilidad); ocultar pedidos y envíos. Al cotizar, se presenta como opcional.

## Fase 2b — Diseño según maqueta 🟡
- [x] Guía visual (colores, tipos, botones, tarjetas) tomada de la maqueta, sin rasgos de IA (`globals.css`, bloque v1).
- [x] Inicio de muestra (`web/src/app/page.tsx`, componentes en `web/src/components/v1/`). Inicio anterior en `/anterior` como referencia.
- [ ] Aprobación del ingeniero.

## Fase 3 — Estructura y Tienda 🟡
- [x] Menú: Inicio, Nuestra historia, Tienda, Cultura, Asistente, Contacto (menú móvil incluido). Rutas `/historia`, `/tienda`, `/tienda/[slug]`, `/cultura`, `/asistente`, `/contacto`. `/regalos` redirige a `/tienda`.
- [x] `/tienda`: filtro por categoría, precio "desde", disponibilidad.
- [x] Ficha: foto, descripción, presentación, molienda si se confirma, cantidad, lote solo si está validado.
- [x] Botón "Comprar por WhatsApp" (`web/src/lib/whatsapp.ts`): producto, presentación, precio, cantidad y enlace. Sin precio: "Consultar precio". Reutiliza `business.whatsapp`.
- [x] Nota de pago: transferencia o Yape con verificación manual; envío por coordinar.
- [x] Inicio: resumen con accesos a todas las secciones y productos destacados.

## Fase 4 — Historia y Contacto 🟡
- [x] `/historia`: José Sánchez Delgado, Chota, décadas 1960–1980; línea narrativa; reutiliza `story-video.tsx` (sin reproducción automática). Fotos familiares cuando lleguen. Etiqueta reutilizable "Recreación histórica".
- [x] `/contacto`: reutiliza mapa, `HoursTable`, `OpenStatus`, redes. Formulario con zod, honeypot, tiempo mínimo y límite por IP; se guarda en tabla `messages`, visible en el panel. Aviso de privacidad (Ley 29733). 🔴 correo de destino.

## Fase 5 — Cultura 🟡
- [x] Tablas `articles` y `article_categories` (cuerpo, portada, video, productos relacionados, fuentes, borrador/publicado). Cinco líneas: café, cacao, métodos, recetas, mitos.
- [x] `/cultura`, por categoría y por artículo. Migrar recetas y reels actuales (`recipes.tsx`, `prep-reel.tsx`); rotular las imágenes hechas con IA.
- [x] Contenido inicial: 8 métodos, 4 recetas, 2 artículos de café, 2 de cacao, 2 mitos. Los de salud citan evidencia y quedan en borrador hasta que la empresa los valide.

## Fase 6 — Técnica y publicación 🔴
- [x] SEO: metadatos, OpenGraph, sitemap, robots, datos estructurados (Store). Cabeceras de seguridad. Imágenes optimizadas (AVIF/WebP). (04/12/2026)
- [ ] Analítica sin cookies (depende del hosting).
- [ ] Cambiar PGlite por Postgres alojado (esquema ya portable). Respaldo y restauración probados.
- [ ] Revisar dominio y hosting existentes antes de contratar; cuentas a nombre de la empresa.
- [ ] Pruebas (móvil, tablet, escritorio, zoom 200 %), retirar el aviso de prototipo, publicar.
- [x] Manual y documentación técnica (13/12/2026, `docs/manual/`).
- [ ] Entrega de accesos al ingeniero.

## Fase 7 — Panel de administración completo (Raiza; frontend lo hace Abril)
Hosting: cPanel AQP (Node 22 + PostgreSQL); fotos en carpeta del servidor.
- [x] 7.1 Usuarios (10/12/2026, probado): superusuario (ingeniero) crea usuarios admin/vendedor; quitar Mensajes del panel (tabla se borra cuando Abril quite Contacto).
- [x] 7.2 Productos (10/12/2026, probado): crear, editar, ocultar, fotos, presentaciones con stock, lotes.
- [x] 7.3 (10/12/2026, probado) Nueva venta (tienda/WhatsApp/web), pedidos por canal; stock baja al quedar pagado y vuelve si se anula.
- [x] 7.4 (10/12/2026, probado) Inicio con resumen, historial de stock, manual de uso en el panel.

- [x] 7.5 (10/12/2026, probado) Pagos por verificar + API para la IA de WhatsApp (`docs/api-asistente.md`).

## En paralelo — Propuesta formal 🟡
Word con los 7 puntos de la sección 14. Los montos se dejan en blanco para que los definas tú.

## Final — Asistente IA (compañero)
- [ ] Le dejamos listos: consultas públicas de `web/src/lib/catalog.ts`, artículos publicados y el espacio en el menú (enlace a WhatsApp por ahora).

## Verificación por fase
`npm run lint`, `npm run build` y navegador a 375, 768 y 1440 px sin desbordes ni errores de consola.
- F1: migra sin perder pedidos; 14 productos, 27 presentaciones.
- F2: sin "Jaén" ni puntaje de marca; `/pedido` 404 y crear pedidos falla en servidor.
- F3: 27 mensajes de WhatsApp con los 5 datos o "Consultar precio".
- F4–F5: envío válido se guarda, bot rechazado, borradores no visibles.
