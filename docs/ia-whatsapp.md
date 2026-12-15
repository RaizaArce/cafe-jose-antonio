# IA de WhatsApp (n8n + Claude + YCloud)

Flujo: `n8n/whatsapp-agente.json` («José Antonio - WhatsApp (YCloud)»). Contrato con la web: `docs/api-asistente.md`. Manual: temas 17 a 20.

```
Cliente ─WhatsApp─► YCloud ─► n8n ─► Claude
                                │  ▲
                     API de la web  └─ aviso del pago ◄─ el vendedor aprueba en Pagos por verificar
```

## Qué hace
| Llega | Qué pasa |
|---|---|
| Un texto | Claude responde con el catálogo y los datos de pago que da la web en ese momento. Recomienda productos y puede **crear**, **consultar** y **anular** pedidos |
| Una captura | Claude lee método, monto, operación, fecha y destinatario. El flujo la sube a **Pagos por verificar** del panel, en el último pedido de ese cliente. Al cliente le responde «Recibimos tu comprobante, lo verificamos y te confirmamos» |
| Un audio | Le pide que escriba: los audios no se transcriben |
| Avisos de entrega, reacciones, stickers, reintentos de YCloud | Se ignoran |
| Aviso de la web | Antes de escribir al cliente consulta el pedido en la web. Un aviso falso o repetido no envía nada |

| Aviso | Mensaje al cliente |
|---|---|
| `pago_aprobado` | «¡Listo! Confirmamos el pago de tu pedido JA-… por S/ … Ahora coordinamos la entrega por aquí.» |
| `pago_rechazado` | «No pudimos validar el pago… Motivo: … ¿Nos envías otra captura del pago?» |
| `pedido_anulado` | «Tu pedido JA-… fue anulado. Si quieres, te ayudo a hacer uno nuevo.» |

Las reglas de cómo responde están en el *System Message* del nodo «Asistente de WhatsApp»: no inventa precios, dice «por confirmar» o «referencial», nunca dice «pagado» antes del aviso, no da consejos médicos, no nombra productores y pasa los reclamos a una persona.

## Conectarlo

**1. YCloud** (app.ycloud.com, con la cuenta de la empresa)
1. **Phone Numbers:** conecta el número de la cafetería. YCloud abre el registro de Meta Business.
2. **Developers → API Keys:** copia la clave de la API.
3. **Developers → Webhooks → Add endpoint:**
   - **URL:** la *Production URL* del nodo «WhatsApp (YCloud)».
   - **Evento:** `whatsapp.inbound_message.received`.

**2. n8n**
1. *Import from file*: `n8n/whatsapp-agente.json`.
2. Revisa que **cada nodo** tenga la credencial correcta. Al importar, n8n puede ponerles credenciales de otros flujos, por ejemplo de EKAM.

| Credencial (tipo) | Name / Value | Nodos |
|---|---|---|
| «API José Antonio» (*Header Auth*) | `Authorization` / `Bearer AGENT_API_KEY` | Catálogo, crear_pedido, consultar_pedido, anular_pedido, Enviar comprobante, Ver pedido |
| «YCloud José Antonio» (*Header Auth*) | `X-API-Key` / la clave de YCloud | Descargar imagen, Responder por WhatsApp, Enviar aviso |
| Anthropic | La clave de console.anthropic.com (puede ser la del chat) | Modelo Claude, Leer captura (Claude) |

3. Nodo «Leer entrada»: revisa `atencion`, el número donde atiende una persona.
4. **Publish.**

**3. Servidor:** en `/data/claves.env` (manual, tema 18, paso 3), `AGENT_API_KEY` ya está puesta. En `AGENT_WEBHOOK_URL` pon la *Production URL* del nodo «Avisos de la web» y reinicia `cafe-panel`.

**4. Prueba final:** la lista del manual, tema 20.

## Tener en cuenta
- **Al actualizar el flujo, importa el JSON sobre el mismo flujo; no crees otro.** n8n guarda dentro del flujo qué pedido es de qué cliente y el número de la tienda; un flujo nuevo empieza sin esa lista.
- **Regla de las 24 horas de WhatsApp:** si el cliente no escribió en las últimas 24 h, no se le puede enviar un texto libre, y el aviso del pago no llega. Para eso hace falta una plantilla aprobada (pendiente).
- **Cada mensaje se responde por separado:** no junta varios mensajes seguidos, como sí hace EKAM.
- **No se verifica la firma de YCloud** (`YCloud-Signature`). Un mensaje falso no puede confirmar pagos, porque todo pasa por la API con clave y por una persona en el panel.
- **La memoria de cada conversación vive en n8n** y se borra si n8n se reinicia. Los pedidos no se pierden: están en la web.
- **`n8n/agente-whatsapp.json` (fase 1, de Raiza)** hace lo mismo sin capturas ni avisos de pago. Este flujo lo reemplaza: usar solo uno de los dos, porque YCloud envía cada mensaje a un solo webhook.

## Cómo se probó
15/12/2026, en una PC, con un n8n aparte, simuladores de YCloud y de Claude, y la web local con su panel:
- Avisos de entrega y eventos repetidos → se ignoran.
- Pregunta → respuesta con el catálogo y los datos de pago.
- Compra → pedido creado en la web.
- Captura → bajada con la clave de YCloud, leída y subida a **Pagos por verificar**.
- Aprobar en el panel → el cliente recibe la confirmación por YCloud.
- Aviso falso y repetido → no se envía nada.
- Antes, con el formato de Meta: rechazo con motivo y consulta del pedido.

**Falta probarlo con Claude real y el número real en YCloud.**
