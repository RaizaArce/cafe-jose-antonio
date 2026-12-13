# Historial hasta el 13/12/2026

Registro antiguo de `ESTADO.md`, solo de consulta. Puede decir cosas que ya cambiaron; lo vigente está en [`ESTADO.md`](../ESTADO.md).
### Hecho (prototipo previo a la spec)
- Portada de una página, /regalos, carrito, /pedido, pago simulado, /admin.
- Analizada la especificación v1.0 contra el código.
- Fase 0: respaldo en `respaldos/2026-12-01-antes-especificacion` (verificado), Git iniciado, PLAN.md.
- 04/12/2026: recibida maqueta del ingeniero (`docs/maqueta-ingeniero.jpg`); preguntas 22–27 añadidas.
- 07/12/2026: repositorio público en GitHub: https://github.com/RaizaArce/cafe-jose-antonio (rama main). Productos del inicio: 5 diseños rechazados; falta foto nueva de las bolsas o decidir otra vía.
- 10/12/2026 · Panel mejorado en línea: inicio por rol, «Qué le falta» por producto, páginas en listas, miniaturas, menú en 5 grupos, textos de tienda (tamaños), Ayuda paso a paso, vista previa de fotos.
- 10/12/2026 · Panel EN LÍNEA: https://panel.cafeycacaojoseantonio.pe (VPS Hostinger EKAM, Docker Manager, proyecto `cafe-panel`: Postgres + app que clona y compila main al arrancar, `deploy/`; HTTPS por el Traefik de n8n). Actualizar = push a main + Reiniciar el proyecto. Claves en `CREDENCIALES-PRIVADO.md` (fuera de git). Superusuarios raiza y joseantonio creados y probados. Hostinger no guarda «Entorno»: SESSION_SECRET se genera en `/data`; usuarios con `scripts/reset-superusuario.mjs` desde la Terminal del contenedor. Respaldos diarios activos (10/12/2026): `/data/respaldos`, 14 días, descarga en Ajustes → Respaldos (superusuario). Manual del ingeniero: al final, cuando la web principal y el panel estén listos.
- 04/12/2026 · Fase 1 lista: BD con 14 productos, 27 presentaciones (11 con precio sin validar, 16 por confirmar), lotes ocultos hasta validar. Probado en copia, en BD vacía y en la real; pedidos intactos.

- 04/12/2026 · Fase 2: sin Jaén, 85 ni perfiles inventados; carrito, pago, regalos, carta y León XIV ocultos (`web/src/lib/features.ts` + `web/src/proxy.ts`); botones "Comprar por WhatsApp"; panel con precio por presentación. Panel probado con sesión (guardar, errores, persistencia, celular).
- 04/12/2026 · Fase 2b: Inicio nuevo con el estilo de la maqueta y fotos reales (tienda, foto original del abuelo, bolsas). Falta aprobación del ingeniero.
- 04/12/2026 · Fase 2b (rev.): Inicio fiel a la maqueta; fotos originales sin reescalar ni IA (`web/public/img/real/`), mismo filtro cálido `.v1-grade`. Catálogo v2. Pendiente: visto bueno del usuario.
- 04/12/2026 · Fase 3: menú con rutas propias; `/tienda` con filtros (categoría, solo disponibles), ficha `/tienda/[slug]` con presentación, molienda, cantidad y WhatsApp; bases de historia, cultura, asistente (solo aviso) y contacto; `/regalos` → `/tienda`. Probado: rutas, mensajes, 375/1440 px, lint, tsc, build.
- 04/12/2026 · Fase 4: `/historia` con línea de tiempo (solo datos confirmados) y video sin autoplay; `/contacto` con formulario (zod, honeypot, 4 s mínimo, 3 por hora por IP con hash) guardado en tabla `messages` y visible en Panel → Mensajes; aviso Ley 29733. Componente `RecreationLabel`. Pendiente: correo de destino (🔴) y confirmar si el video tiene imágenes hechas con IA.
- 04/12/2026 · Fase 5: tabla `articles` (5 categorías, borrador/publicado, fuentes IEEE, productos relacionados); 18 artículos en `web/src/data/cultura.ts` (16 publicados; 2 mitos de salud en borrador hasta validación). `/cultura?categoria=` y `/cultura/[slug]`. Reels con imágenes IA no se migraron.

- 04/12/2026: rediseño fiel a la maqueta del ingeniero (Montserrat + Inter, banners con foto, tarjetas blancas, pie crema). Fotos de stock libres en `web/public/img/stock/` (créditos: `docs/creditos-fotos.md`). Falta visto bueno de la dueña.

- 04/12/2026: recortes rembg (5 productos) en `web/public/img/recorte/`, CATALOG_VERSION 3, logo más grande, iconos de valores a color, sin "Destacados" en inicio. Sin commit.

### Brechas con la spec
- Faltan: Cultura del café y cacao, formulario de contacto, páginas propias de Historia y Tienda, compra por WhatsApp por producto con enlace.
- Falta descripción por producto (la da la empresa).
- Catálogo oficial recibido (14 productos, 27 presentaciones): la web cubre 7; faltan 7, sobran 8 (edición León XIV y 7 regalos).
- Técnico: SEO (sitemap/OG), analítica, antispam, respaldos ni publicación.

### Siguiente paso
- 04/12/2026: Fase 6a hecha (SEO y cabeceras). Falta: dominio y hosting (pregunta 19), Postgres alojado, analítica, pruebas finales, quitar aviso de prototipo, manual. Al publicar, definir NEXT_PUBLIC_SITE_URL.
- 04/12/2026: ajuste visual según maqueta para presentar el lunes 07/12/2026: pie (lema, redes FB/IG/TikTok, WhatsApp, Términos y Privacidad), encabezado con menú activo y carrito "Mi pedido" (un solo mensaje de WhatsApp), inicio, tienda con columna de categorías, cultura con íconos y destacado, historia con foto del abuelo, asistente (solo diseño; botón de chat desactivado).
- 04/12/2026: revisión con 4 subagentes (diseño, pruebas, código, arreglos): botones sobrios, portada más clara, carrito robusto, Términos/Privacidad bien formateados, accesibilidad. Pendiente: confirmar en build que slugs inexistentes den 404 real.
- 04/12/2026: rediseño "Etiqueta de origen" (Fraunces + Inter Tight, fondo claro, sin cajas ni degradados) y pulido con impeccable, design-critique y accessibility-review: contraste AA, táctil 44 px, sin desbordes.
- 04/12/2026: controles del video visibles (tocar el video pausa), página 404 propia, verde WhatsApp y mostaza con contraste AA, horario de contacto sin cortes en móvil.
- Asistente IA: al final, lo hace un compañero.

### Bloqueos
- Precios de 16 presentaciones, lotes, orígenes, dominio/hosting, fotos familiares.
- Dependencias: Next 16.4.6 (04/12/2026). Quedan 4 avisos moderados de esbuild en drizzle-kit (solo herramienta local de migraciones).
- 10/12/2026: hosting de la cafetería = cPanel compartido AQP Host (cafeycacaojoseantonio.pe, 158.69.104.108): tiene Node.js (hasta 22.24), PostgreSQL, SSH, cron, 29 GB. Sirve para la web; fotos en carpeta del servidor. Credenciales: fuera del repo.
- 10/12/2026 · Fase 7.1: login por usuario (ver contraseña, recordarme 30 días), roles super/admin/vendedor, /admin/usuarios y /admin/cuenta; Mensajes fuera del panel (tabla queda hasta que Abril quite Contacto). Primer ingreso con ADMIN_PASSWORD crea el superusuario. Usuario local de prueba: prueba.vendedor. Sin commit. Siguiente: 7.2 productos.
- 10/12/2026 · Fase 7.2: /admin/productos con filtros, nuevo, ficha (datos, fotos WebP 1600 px en UPLOADS_DIR servidas en /media, presentaciones con stock y movimientos, lotes, borrar). Stock null = sin control; 0 = agotado en tienda. Sin commit. Siguiente: 7.3 Nueva venta.
- 10/12/2026 · Fase 7.3: /admin/ventas/nueva (tienda/WhatsApp, pago efectivo/Yape/Plin/POS/transferencia, descuento), /admin/ventas (filtros, totales por método), detalle con nota imprimible, pagar, entregar, anular (solo admin). Stock baja al pagar y vuelve al anular (también pedidos web). Semilla ya no sobrescribe productos. Datos de prueba locales: ventas JA-GENSX, JA-Q9CBM; Gourmet 250 g stock 7. Sin commit. Siguiente: 7.4.
- 10/12/2026 · Fase 7.4: /admin/inicio (hoy, mes, pendientes, stock bajo), /admin/stock (historial con filtros), /admin/ayuda (manual por rol). Login lleva a Inicio (vendedor a Nueva venta). Build OK. Fase 7 completa, sin commit. Pendiente: definir UPLOADS_DIR y respaldo en el hosting; crear 2 superusuarios en producción.
- 10/12/2026 · Fase 7.5: API /api/agente (catálogo, pedido, comprobante, estado, anular; Bearer AGENT_API_KEY) y aviso firmado a AGENT_WEBHOOK_URL; panel /admin/pagos (captura + revisiones automáticas, aprobar/rechazar humano), /admin/configuracion (datos de pago), permiso «Verifica pagos» por vendedor. Probado con script y receptor local. Contrato: docs/api-asistente.md. Variables nuevas en web/.env.example. Sin commit.
- 10/12/2026 · Hosting listo en código: PostgreSQL con DATABASE_URL (PGlite si falta), `npm run superusuario` (emergencia), `scripts/respaldo.sh` (cron diario), `server.mjs` para cPanel. Probado contra Postgres de prueba. Guía: docs/despliegue.md. Sin commit.
- 10/12/2026 · Commit 227937e subido a GitHub (Fase 7 + hosting). Traspaso: docs/traspaso-companera.md.
- 10/12/2026 · Panel en subdominio (`PANEL_HOST`, proxy) e instalable como app (manifiesto + íconos del logo). Probado con build local. Pasos cPanel en docs/despliegue.md §2.1. Sin commit.
- 11/12/2026 · Contacto quitado (página, formulario, enlaces, sitemap) y también la sección Contacto + mapa de /asistente. El mapa va ahora en el pie de todas las páginas, junto a las redes. Privacidad y Términos ya no mencionan el formulario. Para Raiza: ya se puede borrar la tabla `messages` y `web/src/lib/messages.ts` (sin uso). Rama `quitar-contacto`.
- 11/12/2026 · /cultura más ligera: cada tema (Todo, Café, Cacao, Métodos, Recetas, Mitos) abre debajo la lista de sus artículos; «Todo» aparece abierta al entrar (`web/src/components/v1/topic-menu.tsx`; el tema abierto queda en `?categoria=`). Sin tarjetas debajo. Pendiente previo: el encabezado desborda 18 px en pantallas de 320 px.
- 11/12/2026 · Pie: sin el aviso «Prototipo»; en Historia, Tienda y Cultura (y sus páginas internas) el pie solo lleva los enlaces, sin logo, redes ni mapa (`compactFooter`).
- 11/12/2026 · Chat de /asistente hecho: `/api/chat` → n8n → Claude, con el catálogo y los artículos en cada mensaje. Probado de punta a punta con un n8n temporal y un Claude simulado; falta probarlo con Claude real. Guía: `docs/asistente-web.md`; flujo: `n8n/asistente-web.json`. Variables nuevas: CHAT_WEBHOOK_URL y CHAT_WEBHOOK_KEY. Siguiente: IA de WhatsApp con `docs/api-asistente.md`.
- 11/12/2026 · Para Raiza: en una base nueva, los 3 cafés y 4 minitabletas quedan sin categoría y con el nombre antiguo («Café 0» en la tienda), porque `seedIfEmpty` los crea antes que `syncCatalog`. Revisar si pasa en el panel en línea.
- 13/12/2026 · PR 1 de Abril (`quitar-contacto`) revisado y unido a main. Falta probar el chat con Claude real. Resumen: `docs/cambios-web-publica.md`.
- 13/12/2026 · Corregido en `web/src/db/seed.ts` (`completeFirstProducts`): 3 cafés y 4 minitabletas sin categoría, código ni nombre oficial. Se aplica una sola vez al arrancar y respeta lo editado en el panel. Probado en local con base nueva y editada. Subido (61251fb).
- 13/12/2026 · Revisada la conexión panel ↔ web (copia local, base de prueba): datos, precios, fotos, stock, lotes, ocultar, ventas y anulaciones llegan al instante. Corregidos 7 fallos: «Mi pedido» actualiza precio y stock al abrirse (`syncCart`) y excluye agotados; la tarjeta de Tienda usa solo tamaños disponibles y manda a elegir molienda; «Ver web» abre el dominio principal; la ficha muestra «Origen» y todas las fotos (`product-gallery.tsx`); los cafés de Inicio salen del panel (`home-coffees.tsx`). En línea desde el 13/12/2026 (7b56923).
- 13/12/2026 · **Web nueva en producción: https://cafeycacaojoseantonio.pe** (VPS, `cafe-panel`, c297b1e). `www` y `nueva` redirigen ahí; `/nosotros`, `/productos`, `/servicios` y `/ubicanos` también (`proxy.ts`). Precios publicados por decisión de Raiza, sin visto bueno del ingeniero.
- 13/12/2026 · DNS (cPanel AQP): dominio raíz → 179.66.128.21; `mail` A y MX → 158.69.104.108 (correo, sigue en AQP: no dar de baja ese hosting). Volver a la web antigua: A del dominio raíz → 158.69.104.108.
- 13/12/2026 · Google Search Console: dominio verificado (TXT `google-site-verification` en el DNS, no borrarlo) con la cuenta `administracion@cafeycacaojoseantonio.pe`; sitemap leído por Google («Correcto», 37 páginas) e indexación de portada y Tienda solicitada. Antes Google no conocía el dominio.
- 13/12/2026 · Panel → Ajustes → Configuración → «Datos del negocio»: WhatsApp, dirección, horario y redes (`web/src/lib/shop.ts`, tabla `settings`). Los botones de WhatsApp pasan por `/wa`, que reenvía al número guardado. Tienda: orden por categoría, 2/3/4 columnas, 24 por página, sin categorías vacías; Inicio se acomoda con 1–3 productos. Probado en local con 2, 5, 14 y 40 productos. En producción.
- 13/12/2026 · Panel → menú «Web»: Artículos (crear, editar, publicar, borrar), Portada y aviso temporal, Textos legales (`web/src/lib/site-content.ts`, `articles.ts`, `app/admin/web-actions.ts`). Probado en copia: 112 páginas, venta, stock, carrito, rol vendedor y 320 px.
- 13/12/2026 · Icono de la pestaña: logo del abuelo en lugar del de Next (`web/src/app/favicon.ico`, `web/public/img/icono-web.png`).
- Para Abril: el chat de `/asistente` (`api/chat/assistant.ts`) aún toma horario, dirección y WhatsApp de `data/site.ts`; cambiarlo a `getShop()`.
