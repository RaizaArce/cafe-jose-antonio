# Cambios de la web pública y chat del asistente

**Fecha:** 12/12/2026 · **Rama:** `quitar-contacto` · **De:** Abril (web pública e IA) · **Para:** Raiza

Explica qué cambió, en qué archivos, cómo probarlo, qué falta y qué le toca a cada quien.

## 1. Resumen

| Parte | Antes | Ahora |
|---|---|---|
| **Contacto** | Página con datos, horario y formulario | Se quitó la página, el formulario y sus enlaces. `/contacto` da 404 |
| **Pie de página** | Logo, lema, redes y WhatsApp | Igual, y además el mapa de Google al lado de las redes |
| **Pie en Historia, Tienda y Cultura** | Pie completo | Solo los enlaces del sitio y los legales. También en cada producto y artículo |
| **Aviso «Prototipo · precios referenciales…»** | En el pie de todas las páginas | Se quitó. Tienda conserva su nota «Los precios son referenciales hasta su confirmación» |
| **Cultura** | 16 tarjetas grandes con foto | Seis temas; al presionar uno se abre la lista de sus artículos. «Todo» aparece abierta al entrar |
| **Asistente IA** | Botón «Iniciar chat» apagado | Chat funcionando por n8n. Sin conectar, dice «El chat estará disponible muy pronto» y ofrece WhatsApp |
| **Privacidad y Términos** | Mencionaban el formulario | Ya no. Privacidad ahora menciona el chat con IA y el mapa de Google |

**No se tocó:** el panel (`/admin`), la API `/api/agente`, la base de datos, las migraciones, `lib/`, `proxy.ts` ni `next.config.ts`.

## 2. Archivos

| Archivo | Qué es |
|---|---|
| `web/src/app/contacto/`, `web/src/components/v1/contact-form.tsx` | Eliminados |
| `web/src/components/v1/footer.tsx` | Pie con mapa. `compact` deja solo los enlaces |
| `web/src/components/v1/page-shell.tsx` | Opción `compactFooter` para usar el pie corto en una página |
| `web/src/components/v1/sections.ts`, `web/src/app/sitemap.ts` | Menú y sitemap sin Contacto |
| `web/src/components/v1/topic-menu.tsx` | **Nuevo.** Temas y listas de Cultura. El tema abierto queda en `?categoria=` |
| `web/src/components/v1/chat.tsx` | **Nuevo.** Ventana del chat |
| `web/src/app/api/chat/` | **Nuevo.** Recibe el mensaje, arma los datos de la tienda y llama a n8n |
| `n8n/asistente-web.json` | **Nuevo.** Flujo para importar en n8n (sin claves) |
| `docs/asistente-web.md` | **Nuevo.** Cómo conectar el chat paso a paso |
| `web/.env.example` | Variables nuevas: `CHAT_WEBHOOK_URL` y `CHAT_WEBHOOK_KEY` |

## 3. Cómo funciona el chat

```
Visitante → /asistente → /api/chat (web) → n8n → Claude → respuesta
```
- En cada mensaje la web envía el catálogo, los artículos publicados y los datos de la tienda. **Los precios salen del catálogo:** al cambiarlos en el panel, el chat usa los nuevos sin tocar código ni n8n.
- Donde no hay precio tiene la instrucción de decir «precio por confirmar»; si no está validado, «precio referencial».
- No toma pedidos ni pagos, no da consejos médicos y no nombra productores. Para comprar deriva a WhatsApp.
- Límites: 500 caracteres por mensaje y 20 mensajes cada 10 minutos por visitante.

## 4. Cómo probarlo en tu PC

```
git fetch
git checkout quitar-contacto
cd web
npm install
npm run dev
```
1. `http://localhost:3000`: el menú no tiene Contacto y el pie muestra el mapa junto a las redes.
2. `/historia`, `/tienda` y `/cultura`: el pie solo tiene enlaces.
3. `/cultura`: presiona cada tema; se abre su lista. Presiónalo otra vez y vuelve «Todo».
4. `/asistente`: sin las variables del chat sale «muy pronto» y el botón de WhatsApp.

**Ya probado:** `npm run lint`, `npm run build`, celular (375 px), computadora y, en la página del chat, el equivalente a zoom de 200 %. El chat se probó completo con un n8n temporal y un Claude **simulado**.
**Sin probar:** el chat con Claude real.

## 5. Para publicarlo

1. Revisar la rama y unirla a `main`.
2. En Hostinger, reiniciar `cafe-panel` (*Más acciones → Reiniciar*).

Importante:
- **Al reiniciar, estos cambios todavía no se verán en internet.** En ese servidor solo se abre el panel; `cafeycacaojoseantonio.pe` sigue mostrando la página antigua. Falta apuntar el dominio principal a la web nueva.
- **Para encender el chat en el servidor**, la app necesita `CHAT_WEBHOOK_URL` y `CHAT_WEBHOOK_KEY`. Hoy no están en `deploy/vps-compose.yaml`, y «Entorno» de Hostinger no guarda los valores (`docs/despliegue.md` §5): hay que decidir dónde ponerlos. Las claves no van en el repositorio, porque es público.

## 6. Pendientes

| Pendiente | Quién |
|---|---|
| Revisar y unir esta rama | Raiza |
| Borrar la tabla `messages` y `web/src/lib/messages.ts`: ya nadie los usa | Raiza |
| **Error por revisar:** en una base nueva, los 3 cafés y 4 minitabletas quedan sin categoría y con el nombre antiguo; en Tienda sale «Café 0». En `web/src/db/seed.ts`, `seedIfEmpty` los crea antes que `syncCatalog`. Ver si pasa en el panel en línea | Raiza |
| Importar el flujo en n8n, poner las credenciales y probar con Claude real (`docs/asistente-web.md`) | Abril |
| Conectar la IA de WhatsApp (`docs/api-asistente.md`). **En pausa:** falta el número | Abril |
| Precios: confirmar 11 y definir 16 | Ingeniero o dueños |
| Número de WhatsApp para la IA y cuenta de Claude a nombre de la empresa | Ingeniero o dueños |
| Dos artículos de Mitos siguen en borrador; esa lista sale vacía | La empresa los valida |
| Revisar los textos de Privacidad | Ingeniero o empresa |
| El chat de `/asistente` debe leer horario, dirección y WhatsApp con `getShop()` (`web/src/lib/shop.ts`), no de `data/site.ts` | Abril |
| Apuntar el dominio principal a la web nueva | Abril y Raiza |
