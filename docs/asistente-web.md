# Chat de /asistente (n8n + Claude)

```
Visitante → /asistente → /api/chat (web) → n8n «José Antonio - Asistente web» → Claude → respuesta
```
- La web envía a n8n cada mensaje junto con el catálogo, los artículos publicados y los datos de la tienda (WhatsApp, dirección y horario de Ajustes → Configuración). La IA solo usa eso: no inventa precios y no entra a la base.
- No toma pedidos ni pagos: deriva a WhatsApp. Los pedidos y comprobantes son de la IA de WhatsApp (`docs/api-asistente.md`), que es otro flujo.
- Código: `web/src/app/api/chat/` (servidor) y `web/src/components/v1/chat.tsx` (pantalla). Flujo: `n8n/asistente-web.json`.
- Sin las dos variables de abajo, la página muestra «El chat estará disponible muy pronto» y el botón de WhatsApp.

## Conectarlo
1. **n8n → Import from file:** `n8n/asistente-web.json`.
2. **Nodo «Mensaje de la web» → credencial nueva «Header Auth»:** Name `Authorization`, Value `Bearer <clave>`. La clave es la de `CHAT_WEBHOOK_KEY` en `web/.env.local`.
3. **Nodo «Modelo Claude» → credencial de Anthropic.** Modelo: `claude-haiku-5-5`.
4. **Publish** y copiar la *Production URL* del nodo «Mensaje de la web».
5. En `web/.env.local`, poner esa dirección en `CHAT_WEBHOOK_URL` y reiniciar `npm run dev`.
6. En el servidor, poner las mismas dos variables en `/data/claves.env` y reiniciar (`docs/despliegue.md` §5).

Las claves nunca van al repositorio ni dentro del JSON del flujo.

## Cambiar cómo responde
En n8n, nodo «Asistente José Antonio» → *System Message*. Al cambiarlo, exportar el flujo y reemplazar `n8n/asistente-web.json`.

## Límites puestos
500 caracteres por mensaje; 20 mensajes cada 10 minutos por visitante y 300 en total; recuerda los últimos 8 intercambios de la conversación. n8n no guarda las conversaciones que salen bien (solo los errores).
