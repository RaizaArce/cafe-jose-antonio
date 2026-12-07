# Café y Cacao José Antonio (Agroindustrias José Antonio)
Web del negocio (Chiclayo). App en `web/`: Next.js 16, Tailwind, Drizzle + PGlite. Ejecutar: `cd web; npm run dev`.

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
| Decisiones | `DECISIONES.md` |
| Errores resueltos | `ERRORES.md` |
| Qué está encendido o apagado (carrito, regalos, carta) | `web/src/lib/features.ts` |
| Guía para la compañera (PDF) | `docs/guia-companera.pdf` |
| Preguntas pendientes | `docs/preguntas-ingeniero.md` |
| Alcance oficial | `docs/Especificacion_*.docx` |
| Catálogo oficial (14 productos) | `docs/catalogo-oficial.md` |
| Maqueta visual del ingeniero | `docs/maqueta-ingeniero.jpg` |
| Créditos de fotos libres | `docs/creditos-fotos.md` |
| Marca y catálogo conocido | `PRODUCT.md` (alcance anterior a la spec) |
| Sistema visual | `DESIGN.md` |
| Textos y productos semilla | `web/src/data/site.ts` |
| Esquema de datos | `web/src/db/schema.ts` |
| Catálogo semilla (14 productos) | `web/src/data/catalogo.ts` (subir `CATALOG_VERSION` en `web/src/db/seed.ts` al cambiarlo) |
| Reglas de Next 16 | `web/AGENTS.md` |
