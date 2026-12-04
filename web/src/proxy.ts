import { NextResponse, type NextRequest } from "next/server";
import { features } from "@/lib/features";

// Server-side switch for the parts turned off in src/lib/features.ts: their
// URLs answer 404 (or send admins to the product list) whatever the browser
// shows. Server actions are guarded separately in their own files.
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const notFound = () => NextResponse.rewrite(new URL("/_no-disponible", request.url));

  if (!features.shop) {
    if (/^\/(pedido|pago-prueba)(\/|$)/.test(path) || path.startsWith("/api/pagos")) return notFound();
    if (path === "/admin" || /^\/admin\/(pedidos|envios|comprobantes)(\/|$)/.test(path)) {
      return NextResponse.redirect(new URL("/admin/productos", request.url));
    }
  }
  if (!features.gifts && /^\/regalos(\/|$)/.test(path)) return NextResponse.redirect(new URL("/tienda", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/pedido/:path*", "/pago-prueba/:path*", "/api/pagos/:path*", "/admin", "/admin/:path*", "/regalos/:path*"],
};
