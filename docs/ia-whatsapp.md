# IA de WhatsApp (n8n + Claude + Meta)

Flujo: `n8n/whatsapp-agente.json` («José Antonio - WhatsApp»). Contrato con la web: `docs/api-asistente.md`. Manual: temas 17 a 20.

```
Cliente ─WhatsApp─► Meta ─► n8n ─► Claude
                              │  ▲
                   API de la web  └─ aviso del pago ◄─ persona aprueba en Pagos por verificar
```

## Qué hace
| Llega | Qué pasa |
|---|---|
| Un texto | Claude responde con el catálogo y los datos de pago que da la web en ese momento. Puede **crear**, **consultar** y **anular** pedidos |
| Una captura | Claude lee los datos (método, monto, operación, fecha, destinatario) y el flujo la envía a la web para el último pedido de ese cliente. El cliente recibe «Recibimos tu comprobante, lo verificamos y te confirmamos» |
| Un audio | Le pide que escriba: no se transcriben |
| Stickers, reacciones, avisos de lectura | Se ignoran |
| Aviso de la web | Antes de escribir al cliente, consulta el pedido en la web. Un aviso falso no envía nada, y uno repetido tampoco |

| Aviso | Mensaje al cliente |
|---|---|
| `pago_aprobado` | «¡Listo! Confirmamos el pago de tu pedido JA-… por S/ … Ahora coordinamos la entrega por aquí.» |
| `pago_rechazado` | «No pudimos validar el pago… Motivo: … ¿Nos envías otra captura del pago?» |
| `pedido_anulado` | «Tu pedido JA-… fue anulado. Si quieres, te ayudo a hacer uno nuevo.» |

Las reglas de cómo responde están en el *System Message* del nodo «Asistente de WhatsApp»: no inventa precios, dice «por confirmar» o «referencial», nunca dice «pagado» antes del aviso, no da consejos médicos, no nombra productores y pasa los reclamos a una persona.

## Conectarlo

**1. Meta (con la cuenta de la empresa)**
1. En developers.facebook.com, crea una app de tipo *Business* y agrégale el producto **WhatsApp**.
2. Registra el número. Si ese número está hoy en la app de WhatsApp de un celular, primero decidan con la empresa qué pasará con él.
3. En Business Manager crea un **usuario del sistema** con el permiso `whatsapp_business_messaging` y genera un **token permanente**. El token temporal de la página de prueba vence en 24 h.

**2. n8n**
1. *Import from file*: `n8n/whatsapp-agente.json`.
2. Crea tres credenciales:

| Credencial (tipo) | Valor | Nodos |
|---|---|---|
| «API José Antonio» (*Header Auth*) | Name `Authorization`, Value `Bearer AGENT_API_KEY` | crear_pedido, consultar_pedido, anular_pedido, Catálogo, Enviar comprobante, Ver pedido |
| «WhatsApp José Antonio» (*Header Auth*) | Name `Authorization`, Value `Bearer TOKEN_PERMANENTE_DE_META` | Datos de la imagen, Descargar imagen, Responder por WhatsApp, Enviar aviso |
| Anthropic | La clave de console.anthropic.com | Modelo Claude, Leer captura (Claude) |

3. Nodo «Leer entrada»: cambia `verify` por un texto que inventes y revisa `atencion`, el número donde atiende una persona.
4. **Publish.**

**3. Webhook en Meta** (WhatsApp → Configuración → Webhook)
- *Callback URL*: la *Production URL* del nodo «WhatsApp: mensajes».
- *Verify token*: el mismo texto de `verify`.
- Suscríbete al campo **messages**.

**4. Servidor**
En `/data/claves.env` (manual, tema 18, paso 3) pon `AGENT_API_KEY` y, en `AGENT_WEBHOOK_URL`, la *Production URL* del nodo «Avisos de la web». Reinicia `cafe-panel`; la primera vez, dos veces.

**5. Prueba final:** la lista del manual, tema 20.

## Tener en cuenta
- **Al actualizar el flujo, importa el JSON sobre el mismo flujo; no crees otro.** n8n guarda dentro del flujo qué pedido es de qué cliente; un flujo nuevo empieza sin esa lista, y los avisos de pedidos anteriores no llegarían.
- **Regla de las 24 horas de Meta:** si el cliente no escribió en las últimas 24 h, Meta no deja enviarle un texto libre, y el aviso del pago no llega. Para eso hace falta una plantilla aprobada por Meta (pendiente).
- Cada mensaje se responde por separado: no junta varios mensajes seguidos, como sí hace EKAM.
- No se verifica la firma de Meta (`X-Hub-Signature-256`). Un mensaje falso no puede confirmar pagos, porque todo pasa por la API con clave y por una persona en el panel.
- La memoria de cada conversación vive en n8n y se borra si n8n se reinicia. Los pedidos no se pierden: están en la web.
- Si Meta retira la versión `v23.0`, cambia `graph` en el nodo «Leer entrada».

## Cómo se probó
13/12/2026, en una PC, con un n8n aparte, simuladores de Meta y de Claude, y la web local con su panel:
- Verificación del webhook: token correcto 200, incorrecto 403.
- Pregunta → respuesta con el catálogo y los datos de pago.
- Compra → pedido creado en la web.
- Captura → comprobante en «Pagos por verificar», con monto y operación.
- Aprobar en el panel → el cliente recibe la confirmación. Rechazar → recibe el motivo.
- Aviso falso y aviso repetido → no se envía nada.
- Consultar el pedido → estado correcto.

**Falta probarlo con Claude real y con el número real.**
