import { siteUrl } from "@/lib/site-url";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter_Tight, Kaushan_Script } from "next/font/google";
import { AddedToast } from "@/components/cart/added-toast";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { LiveCatalogProvider } from "@/components/live-catalog";
import { features } from "@/lib/features";
import "./globals.css";

// Serif for headings, sans for text and UI; brush lettering only for the home motto.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
});

const inter = Inter_Tight({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-PE"
      className={`${fraunces.variable} ${inter.variable} ${kaushan.variable} antialiased`}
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
