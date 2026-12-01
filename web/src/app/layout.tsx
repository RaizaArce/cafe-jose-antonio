import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Caveat, Oswald } from "next/font/google";
import { AddedToast } from "@/components/cart/added-toast";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { LiveCatalogProvider } from "@/components/live-catalog";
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

const alegreya = Alegreya_Sans({
  variable: "--font-alegreya",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Café & Cacao José Antonio · Café de especialidad en Chiclayo",
  description:
    "Café peruano orgánico de Jaén con puntaje de cata 85 y cacao 70 %. Cafetería en Torres Paz 792, Chiclayo, y envíos a todo el Perú.",
};

export const viewport: Viewport = {
  themeColor: "#2d1508",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-PE"
      className={`${oswald.variable} ${caveat.variable} ${alegreya.variable} antialiased`}
    >
      <body className="min-h-dvh">
        <LiveCatalogProvider>
          <CartProvider>
            {children}
            <CartDrawer />
            <AddedToast />
          </CartProvider>
        </LiveCatalogProvider>
      </body>
    </html>
  );
}
