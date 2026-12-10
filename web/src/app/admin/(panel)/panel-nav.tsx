"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { features } from "@/lib/features";


type Role = "super" | "admin" | "vendedor";

const allLinks: { href: string; label: string; show: boolean; roles: Role[]; verifier?: boolean }[] = [
  { href: "/admin", label: "Pedidos", show: features.shop, roles: ["super", "admin"] },
  { href: "/admin/inicio", label: "Inicio", show: true, roles: ["super", "admin", "vendedor"] },
  { href: "/admin/ventas/nueva", label: "Nueva venta", show: true, roles: ["super", "admin", "vendedor"] },
  { href: "/admin/ventas", label: "Ventas", show: true, roles: ["super", "admin", "vendedor"] },
  { href: "/admin/pagos", label: "Pagos", show: true, roles: ["super", "admin"], verifier: true },
  { href: "/admin/productos", label: "Productos", show: true, roles: ["super", "admin"] },
  { href: "/admin/stock", label: "Stock", show: true, roles: ["super", "admin"] },
  { href: "/admin/envios", label: "Envíos", show: features.shop, roles: ["super", "admin"] },
  { href: "/admin/configuracion", label: "Configuración", show: true, roles: ["super", "admin"] },
  { href: "/admin/usuarios", label: "Usuarios", show: true, roles: ["super"] },
  { href: "/admin/cuenta", label: "Mi cuenta", show: true, roles: ["super", "admin", "vendedor"] },
  { href: "/admin/ayuda", label: "Ayuda", show: true, roles: ["super", "admin", "vendedor"] },
];

export function PanelNav({ role, verifier, pending }: { role: Role; verifier?: boolean; pending?: number }) {
  const path = usePathname();
  return <NavLinks path={path} role={role} verifier={verifier} pending={pending} />;
}

/** Same menu without the current-page mark: the prerendered shell before the URL is known. */
export function NavLinks({ path, role, verifier, pending = 0 }: { path?: string; role?: Role; verifier?: boolean; pending?: number }) {
  const links = allLinks.filter((l) => l.show && !!role && (l.roles.includes(role) || (l.verifier && verifier)));
  const current = (href: string) =>
    !!path &&
    (href === "/admin"
      ? path === "/admin" || path.startsWith("/admin/pedidos")
      : href === "/admin/ventas"
        ? path === "/admin/ventas" || (path.startsWith("/admin/ventas/") && !path.startsWith("/admin/ventas/nueva"))
        : path.startsWith(href));
  return (
    <nav aria-label="Panel" className="mx-auto flex min-h-11 max-w-[80rem] flex-wrap gap-1 px-2 sm:px-6">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={current(l.href) ? "page" : undefined}
          className="flex min-h-11 items-center border-b-4 border-transparent px-3 font-display text-[0.92rem] uppercase tracking-[0.12em] text-paper/75 no-underline hover:text-paper aria-[current=page]:border-yellow aria-[current=page]:text-paper"
        >
          {l.label}
          {l.href === "/admin/pagos" && pending > 0 && (
            <span className="ml-2 inline-grid min-w-6 place-items-center rounded-full bg-yellow px-1.5 text-[0.8rem] font-bold text-ink" aria-label={`${pending} por verificar`}>
              {pending}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
