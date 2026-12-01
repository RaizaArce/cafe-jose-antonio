# Fotos extraídas (21/10/2026)

Origen: perfiles públicos de la marca. Las URL de CDN caducan; la referencia estable es la publicación.

- Instagram: https://www.instagram.com/cafeycacaojoseantonio/ (publicaciones del 22/01/2026 al 15/10/2026, máxima resolución disponible 1024-1200 px)
- Facebook: https://www.facebook.com/CafeJoseAntonio (vista pública sin sesión: portada, foto de perfil, 8 publicaciones y portadas de 10 reels)
- WhatsApp Business: https://wa.me/c/51949854948 (catálogo completo: 48 productos con precio, 720 px). Detalle en `whatsapp/CATALOGO.md` y datos en `whatsapp/catalogo.json`. Son fotos reales de los productos en el local, la mejor fuente para la tienda.

## Clave para el diseño

| Archivo | Qué es | Nota |
|---|---|---|
| facebook/reels/reel-02_2500-vistas_foto-antigua.jpg | Foto antigua en B/N de un señor sentado (el José Antonio real, según la marca) | Solo 576x1024, es fotograma del reel; pedir el original escaneado |
| facebook/logo-perfil.jpg | Ilustración del logo sin texto | 610 px, recortado; pedir SVG/PNG del logo completo |
| facebook/portada-local.jpg | Portada: bolsas Blanca (Ed. Papa León XIV), Clásico, Gourmet, Premium + logo completo | Parece composición retocada/IA, no foto directa del local |
| instagram/2026-08-27_clientes-en-el-local.jpg | Foto real del local con clientas, mural de granos, lámparas de soga | La mejor foto real disponible |
| instagram/2026-10-15_minitabletas-cacao-1..5.jpg | Minitabletas de cacao 70 % | Piezas diseñadas |
| whatsapp/01, 45, 40, 42 | Bolsas Clásico, Gourmet, Premium y edición León XIV, fotografiadas de verdad | Usadas en la web como `public/img/catalogo-bolsa-*.jpg` |
| whatsapp/41, 07 | Box Catedral y Box Catación | Usadas en la sección Regalos |
| whatsapp/02 | Carta de bebidas con precios | Fuente de la sección Carta |
| whatsapp/14 | Barra de Coffee Break de noche con el logo | Buena foto real para eventos |

Las demás son piezas diseñadas (fechas, promociones) y portadas de reels caseros.

## Mejoras (21/10/2026)

- portada-bolsas, local-clientes y recortes de bolsas en web/public/img: escalados x4 con Real-ESRGAN (realesrgan-x4plus, local) y reducidos a x2.
- logo-abuelo.svg: vectorizado con potrace a partir de la foto de perfil de Facebook (3 colores: blanco, amarillo #f9b234, marrón #6b351b). Reemplazar por el archivo vectorial original cuando lo entreguen.

