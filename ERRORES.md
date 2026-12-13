# Errores resueltos
- Botones del video invisibles → usaban tokens del diseño viejo (text-paper) sobre fondo crema → estilos con tokens actuales (04/12/2026).
- Cafés y minitabletas sin categoría en una base nueva («Café 0» en Tienda) → `seedIfEmpty` los crea antes que `syncCatalog`, que desde 227937e no toca productos existentes → `completeFirstProducts` en `web/src/db/seed.ts` rellena una vez solo lo vacío (13/12/2026).
- Panel con 404 «page not found» tras implementar en hPanel (13/12/2026) → una tecla suelta reemplazó `cafepanel.rule` en el editor .yaml → comparar todas las líneas `traefik.*` con `deploy/vps-compose.yaml` antes de «Implementar», y entrar a «Administrar» desde la lista (el enlace directo abre el editor vacío).
