import { NextResponse, type NextRequest } from "next/server";
import { features } from "@/lib/features";

// Server-side switch for the parts turned off in src/lib/features.ts: their
// URLs answer 404 (or send admins to the panel home) whatever the browser
// shows. Server actions are guarded separately in their own files.
//
// Panel subdomain: with PANEL_HOST=panel.<domain>, the panel lives only there
// ("/" opens it) and the shop's /admin sends people to it; anything else asked
// on the panel host goes back to the public site.
const PANEL_HOST = process.env.PANEL_HOST?.toLowerCase();
const SITE_HOST = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname : undefined;
// Other names of the public site: they send people to the real domain.
const ALIASES = SITE_HOST ? [`www.${SITE_HOST}`, `nueva.${SITE_HOST}`] : [];
// Pages of the site that was here before (until December 2026).
const OLD_PAGES: Record<string, string> = { "/nosotros": "/historia", "/productos": "/tienda", "/servicios": "/", "/ubicanos": "/" };
const PANEL_ASSETS = /^\/(admin|media|panel|img|api|_next)(\/|$)|^\/favicon/;

function hostOf(request: NextRequest) {
  return (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
}

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (ALIASES.includes(hostOf(request))) {
    return NextResponse.redirect(`https://${SITE_HOST}${OLD_PAGES[path] ?? path}${request.nextUrl.search}`, 308);
  }
  if (PANEL_HOST) {
    const onPanel = hostOf(request) === PANEL_HOST;
    if (onPanel && path === "/") return NextResponse.redirect(new URL("/admin", request.url));
    if (onPanel && !PANEL_ASSETS.test(path)) {
      const site = process.env.NEXT_PUBLIC_SITE_URL;
      if (site) return NextResponse.redirect(new URL(path + request.nextUrl.search, site));
    }
    if (!onPanel && /^\/admin(\/|$)/.test(path) && request.method === "GET") {
      return NextResponse.redirect(`https://${PANEL_HOST}${path}${request.nextUrl.search}`);
    }
  }
  if (OLD_PAGES[path]) return NextResponse.redirect(SITE_HOST ? `https://${SITE_HOST}${OLD_PAGES[path]}` : new URL(OLD_PAGES[path], request.url), 308);
  const notFound = () => NextResponse.rewrite(new URL("/_no-disponible", request.url));

  if (!features.shop) {
    if (/^\/(pedido|pago-prueba)(\/|$)/.test(path) || path.startsWith("/api/pagos")) return notFound();
    if (path === "/admin" || /^\/admin\/(pedidos|envios)(\/|$)/.test(path)) {
      return NextResponse.redirect(new URL("/admin/inicio", request.url));
    }
  }
  if (!features.gifts && /^\/regalos(\/|$)/.test(path)) return NextResponse.redirect(new URL("/tienda", request.url));
  const response = NextResponse.next();
  // Only the real domain may appear in search engines: not the panel.
  if (SITE_HOST && hostOf(request) !== SITE_HOST) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  // Everything but Next's own files: the panel host must see every path.
  matcher: ["/((?!_next/static|_next/image).*)"],
};
