import { siteUrl } from "@/lib/site-url";
import type { Metadata, Viewport } from "next";
import { Inter, Kaushan_Script, Montserrat } from "next/font/google";
import { AddedToast } from "@/components/cart/added-toast";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { LiveCatalogProvider } from "@/components/live-catalog";
import { features } from "@/lib/features";
import "./globals.css";

// Bold sans for headings (as in the engineer's mock-up), Inter for text;
// brush lettering only for the mottos.
const montserrat = Montserrat({
  variable: "--font-head",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const kaushan = Kaushan_Script({
  variable: "--font-kaushan",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Café & Cacao José Antonio · Café de especialidad en Chiclayo",
  description:
    "Café de especialidad de San Ignacio, Cajamarca, cacao y chocolates peruanos. Tienda en Chiclayo; compra por WhatsApp con envíos a todo el Perú.",
  // Browser tab, Google results and phone home screen; favicon.ico has the small sizes.
  icons: { icon: { url: "/img/icono-web.png", sizes: "192x192", type: "image/png" }, apple: "/panel/apple-touch-icon.png" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Café & Cacao José Antonio",
    images: [{ url: "/img/real/local-interior.jpg", alt: "Interior de la tienda José Antonio en Chiclayo" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#fbf4e8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-PE"
      className={`${montserrat.variable} ${inter.variable} ${kaushan.variable} antialiased`}
    >
      <body className="min-h-dvh">
        <LiveCatalogProvider>
          <CartProvider>
            {children}
            {features.shop && (
              <>
                <CartDrawer />
                <AddedToast />
              </>
            )}
          </CartProvider>
        </LiveCatalogProvider>
      </body>
    </html>
  );
}
