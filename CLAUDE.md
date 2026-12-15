# Café y Cacao José Antonio (Agroindustrias José Antonio)
Web del negocio (Chiclayo). App en `web/`: Next.js 16, Tailwind, Drizzle + PGlite. Ejecutar: `cd web; npm run dev`.

> **Al empezar cualquier sesión:** si quien trabaja es la compañera (diseño o IA de WhatsApp), avísale que lea `docs/traspaso-companera.md` §11 y §14 (cambios del 10/12/2026: panel en línea en el VPS, misma base de datos que la tienda) y que haga `git pull` primero.

## Reglas
- Manda la especificación v1.0 del ingeniero (`docs/Especificacion_Web_Agroindustrias_Jose_Antonio_v1.docx`). Lo hecho antes fue un prototipo por cuenta propia.
- No publicar precios, orígenes ni puntajes sin validar; el puntaje es por lote, no de marca.
- No nombrar productores, asociaciones ni cooperativas.
- Imagen o video histórico hecho con IA: rotular "recreación histórica".
- No alterar el rostro del abuelo.
- Diseño proporcional a cualquier tamaño y zoom. El video de historia nunca se reproduce solo.

- Asistente IA: lo integra un compañero, al final. No tocarlo.
- Una fase a la vez, con pruebas y visto bueno antes de la siguiente.

## Qué leer
| Tema | Archivo |
|---|---|
| Estado y siguiente paso | `ESTADO.md` |
| Fases y casillas | `PLAN.md` |
| Historial anterior al 13/12/2026 | `docs/historial.md` |
| Manual de entrega (fuente; el PDF con claves queda en `entrega/`, fuera de git) | `docs/manual/` |
| Decisiones | `DECISIONES.md` |
| Errores resueltos | `ERRORES.md` |
| Qué está encendido o apagado (carrito, regalos, carta) | `web/src/lib/features.ts` |
| Guía para la compañera (PDF) | `docs/guia-companera.pdf` |
| Preguntas pendientes | `docs/preguntas-ingeniero.md` |
| API para la IA de WhatsApp | `docs/api-asistente.md` |
| Cambios de la web pública (12/12/2026): qué cambió, cómo probar, pendientes | `docs/cambios-web-publica.md` |
| Chat de /asistente (n8n) | `docs/asistente-web.md` |
| IA de WhatsApp (n8n + YCloud): qué hace y cómo conectarla | `docs/ia-whatsapp.md` |
| Despliegue, respaldo, acceso de emergencia | `docs/despliegue.md` |
| Traspaso para la compañera (qué no romper, cómo empezar) | `docs/traspaso-companera.md` |
| Alcance oficial | `docs/Especificacion_*.docx` |
| Catálogo oficial (14 productos) | `docs/catalogo-oficial.md` |
| Maqueta visual del ingeniero | `docs/maqueta-ingeniero.jpg` |
| Créditos de fotos libres | `docs/creditos-fotos.md` |
| Marca y catálogo conocido | `PRODUCT.md` (alcance anterior a la spec) |
| Sistema visual | `DESIGN.md` |
| Lo que se edita en el panel (datos del negocio, portada, aviso, legales) | `web/src/lib/shop.ts`, `web/src/lib/site-content.ts` |
| Textos y productos semilla | `web/src/data/site.ts` |
| Esquema de datos | `web/src/db/schema.ts` |
| Catálogo semilla (14 productos) | `web/src/data/catalogo.ts` (subir `CATALOG_VERSION` en `web/src/db/seed.ts` al cambiarlo) |
| Reglas de Next 16 | `web/AGENTS.md` |
