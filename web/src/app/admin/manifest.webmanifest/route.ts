// Makes the panel installable as an app (phone or the shop's PC): opens
// without the browser bar, with the logo as icon. Only for /admin.
export function GET() {
  return Response.json(
    {
      name: "Panel · Café & Cacao José Antonio",
      short_name: "Panel JA",
      description: "Ventas, stock y pagos de Café & Cacao José Antonio",
      lang: "es-PE",
      start_url: "/admin",
      scope: "/admin",
      display: "standalone",
      background_color: "#fbedd0",
      theme_color: "#2d1508",
      icons: [
        { src: "/panel/icono-192.png", sizes: "192x192", type: "image/png" },
        { src: "/panel/icono-512.png", sizes: "512x512", type: "image/png" },
        { src: "/panel/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
