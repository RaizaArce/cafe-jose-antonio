import { siteUrl } from "@/lib/site-url";
import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Caveat, Kaushan_Script, Libre_Caslon_Text, Oswald } from "next/font/google";
import { AddedToast } from "@/components/cart/added-toast";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { LiveCatalogProvider } from "@/components/live-catalog";
import { features } from "@/lib/features";
import "./globals.css";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
});

// Brush lettering for the motto only, as in the engineer's mock-up.
const kaushan = Kaushan_Script({
  variable: "--font-kaushan",
  subsets: ["latin"],
  weight: "400",
});

// Classic serif for headings, like the titles of the brand's own posts.
const caslon = Libre_Caslon_Text({
  variable: "--font-caslon",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

const alegreya = Alegreya_Sans({
  variable: "--font-alegreya",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Café & Cacao José Antonio · Café de especialidad en Chiclayo",
  description:
    "Café de especialidad de San Ignacio, Cajamarca, cacao y chocolates peruanos. Tienda en Torres Paz 792, Chiclayo; compra por WhatsApp con envíos a todo el Perú.",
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
  themeColor: "#2d1508",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-PE"
      className={`${oswald.variable} ${caveat.variable} ${kaushan.variable} ${caslon.variable} ${alegreya.variable} antialiased`}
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
