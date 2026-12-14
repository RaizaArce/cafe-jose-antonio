# Estado — 13/12/2026

## En línea
- Web: https://cafeycacaojoseantonio.pe · Panel: https://panel.cafeycacaojoseantonio.pe (VPS Hostinger, proyecto `cafe-panel`, misma base de datos).
- Publicar un cambio: subir a `main` y reiniciar `cafe-panel` (`docs/despliegue.md` §5).
- Desde el panel se edita: productos, precios, fotos, stock, ventas, datos del negocio, portada, aviso, artículos, textos legales y usuarios.
- El correo y el DNS siguen en AQP Host: no dar de baja ese hosting.

## Hecho el 13/12/2026
- Web nueva en el dominio principal; Google Search Console verificado y sitemap enviado.
- Menú «Web» del panel, datos del negocio editables, tienda ordenada con cualquier cantidad de productos e icono con el logo.
- Manual de entrega en PDF (`entrega/`, privado). Fuente: `docs/manual/`.
- `deploy/arranque.sh` lee las claves de la IA de `/data/claves.env`. **Sin probar en el servidor:** la primera vez hay que reiniciar dos veces.
- Archivos ordenados: `propuestas-portada` pasó a `assets/`; se quitó la copia repetida de la especificación (queda la de `docs/`).

## Hecho el 13/12/2026 (Abril)
- El chat de `/asistente` lee el WhatsApp, la dirección y el horario del panel (`getShop()`). Probado en local: al guardar en Ajustes → Configuración, el siguiente mensaje ya trae los datos nuevos.

## Pendiente
| Qué | Quién |
|---|---|
| Entregar el manual; confirmar con qué cuenta se entra a n8n | Raiza |
| Al final: pasar el repositorio a una cuenta de GitHub con el correo `administracion@`; luego cambiar la dirección en `deploy/vps-compose.yaml`, en el servidor y en el manual | Raiza |
| Probar el panel en línea con sesión iniciada | Raiza |
| Cambiar todas las contraseñas al recibir el proyecto | Ingeniero |
| Renovar el VPS (vence el 28/12/2026) | Ingeniero |
| Poner 16 precios; revisar los demás, el horario, el WhatsApp y «orgánico» | Ingeniero |
| Aprobar Términos y Privacidad | Ingeniero |
| Encender el chat de `/asistente` con Claude real (`docs/asistente-web.md`) | Abril |
| IA de WhatsApp (`docs/api-asistente.md`): faltan el número y la cuenta de Claude | Abril |
| Opcional: textos de Historia editables desde el panel | Raiza |

Historial anterior: `docs/historial.md`.
