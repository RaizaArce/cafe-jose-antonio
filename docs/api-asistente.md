# API para el asistente de WhatsApp

Contrato entre la web (panel) y la IA de WhatsApp (n8n u otra). La IA vende y recibe capturas; **una persona aprueba cada pago en el panel** (`/admin/pagos`).

## Acceso
- Base: `https://<dominio>/api/agente`
- Cabecera en todas las llamadas: `Authorization: Bearer <AGENT_API_KEY>` (variable del servidor, 32+ caracteres). Sin ella: `401 {"error":"no_autorizado"}`.
- Montos en soles con decimales (`27.5`). Los precios siempre los pone la web; la IA nunca los inventa.

## 1. Catálogo y datos de pago — `GET /catalogo`
Devuelve `productos[]` (solo publicados) y `pago`.
- Cada presentación: `id` (usar en el pedido), `etiqueta`, `precio` (`null` = por confirmar: no cotizar), `disponible`, `stock` (`disponible` | `pocas_unidades` | `agotado` | `sin_control`).
- `moliendas[]`: si no está vacío, el pedido debe indicar `molienda` (`grano` | `molido`).
- `pago`: `titular`, `yape`, `plin`, `cuentas[]`, `instrucciones` (se editan en Panel → Configuración).

## 2. Crear pedido — `POST /pedidos` (JSON)
```json
{ "cliente": { "nombre": "Ana Pérez", "celular": "987654321" },
  "items": [ { "presentacionId": "<uuid>", "cantidad": 2, "molienda": "molido" } ],
  "nota": "Recoge el sábado" }
```
`201 {"codigo":"JA-ABCDE","total":54,"estado":"pendiente_pago","pago":{...}}`. Error `422` con `detalle` legible (sin precio, sin stock, falta molienda).
Guardar `codigo` en la conversación. El stock **no** baja aquí.

## 3. Enviar comprobante — `POST /pedidos/{codigo}/comprobante` (multipart/form-data)
| Campo | Obligatorio | Ejemplo |
|---|---|---|
| `imagen` | sí | JPG/PNG/WebP, máx. 8 MB |
| `metodo` | sí | `yape` \| `plin` \| `transferencia` |
| `monto` | no | `54.00` (lo que leyó la IA) |
| `operacion` | no | número de operación |
| `fecha` | no | fecha/hora tal como aparece |
| `destinatario` | no | nombre o número al que se pagó |
| `banco` | no | `BCP`, `Interbank`… |
| `nota` | no | dudas de la IA |

`202 {"estado":"pago_en_revision"}`. Errores `409`: `ya_hay_un_comprobante_en_revision`, `el_pedido_no_espera_pago`.
**Decir al cliente:** "Recibimos tu comprobante, lo verificamos y te confirmamos." Nunca "pagado".

## 4. Consultar estado — `GET /pedidos/{codigo}`
`estado`: `pendiente_pago` | `pago_en_revision` | `pagado` | `entregado` | `anulado`. `ultimoPago.motivoRechazo` explica un rechazo.

## 5. Anular sin pago — `POST /pedidos/{codigo}/anular`
Solo si está `pendiente_pago` (el cliente desistió). Lo pagado solo lo anula el personal.

## 6. Avisos de la web a la IA (webhook)
La web hace `POST` a `AGENT_WEBHOOK_URL` con JSON:
```json
{ "evento": "pago_aprobado", "codigo": "JA-ABCDE", "fecha": "2026-12-10T15:00:00Z" }
```
Eventos: `pago_aprobado`, `pago_rechazado` (con `motivo`: explicárselo al cliente y pedir otra captura), `pedido_anulado` (con `motivo`).
Verificar la firma: cabecera `X-Firma` = HMAC-SHA256 en hex del cuerpo exacto, con `AGENT_API_KEY`. Si el aviso falla, la IA puede consultar el estado (punto 4).

## Reglas para la IA
- No publicar precios, orígenes ni puntajes que no vengan de `/catalogo`. No nombrar productores ni cooperativas.
- Precio `null` o `agotado`: ofrecer otra presentación o derivar a una persona.
- `precioValidado: false`: decir "precio referencial", como en la web.
- La lectura de la captura solo ayuda; la aprobación siempre es humana.
