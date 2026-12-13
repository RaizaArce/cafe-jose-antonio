import type { Metadata, Viewport } from "next";

// Shared by the panel and its login so both can be installed as an app.
export const panelAppMeta: Metadata = {
  robots: { index: false },
  manifest: "/admin/manifest.webmanifest",
  applicationName: "Panel JA",
  appleWebApp: { capable: true, title: "Panel JA", statusBarStyle: "black-translucent" },
  icons: { icon: { url: "/img/icono-web.png", sizes: "192x192", type: "image/png" }, apple: "/panel/apple-touch-icon.png" },
};

export const panelViewport: Viewport = { themeColor: "#2d1508" };
