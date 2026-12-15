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
- Flujo de la IA de WhatsApp con YCloud (`n8n/whatsapp-agente.json`): atiende, crea pedidos, sube las capturas a Pagos por verificar y avisa al cliente cuando se aprueba o se rechaza el pago. Probado de punta a punta en local con simuladores de YCloud y de Claude (15/12/2026). Reemplaza a `n8n/agente-whatsapp.json` (fase 1).
- 14/12/2026 · Chat de `/asistente` encendido con Claude real (flujo en el n8n del VPS, por ahora el de EKAM).
- `lib/vouchers.ts` y `lib/media.ts`: con `VOUCHERS_DIR=` o `UPLOADS_DIR=` vacías (como dice `.env.example`) la web fallaba al guardar comprobantes y fotos en la PC. Ahora usa la carpeta por defecto. En el servidor no afectaba.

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
| IA de WhatsApp: flujo con YCloud hecho y probado con simuladores (`docs/ia-whatsapp.md`). Falta conectar el número en YCloud, poner las claves y probar con Claude real | Abril |
| Opcional: textos de Historia editables desde el panel | Raiza |

Historial anterior: `docs/historial.md`.
