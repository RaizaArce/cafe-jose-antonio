"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { features } from "@/lib/features";

type Role = "super" | "admin" | "vendedor";
type Item = { href: string; label: string; show: boolean; roles: Role[]; verifier?: boolean };

// Six groups on top; the pages of the current group in a second row.
const groups: { label: string; items: Item[] }[] = [
  {
    label: "Inicio",
    items: [
      { href: "/admin/inicio", label: "Resumen", show: true, roles: ["super", "admin", "vendedor"] },
      { href: "/admin", label: "Pedidos web", show: features.shop, roles: ["super", "admin"] },
    ],
  },
  {
    label: "Vender",
    items: [
      { href: "/admin/ventas/nueva", label: "Nueva venta", show: true, roles: ["super", "admin", "vendedor"] },
      { href: "/admin/ventas", label: "Ventas", show: true, roles: ["super", "admin", "vendedor"] },
      { href: "/admin/pagos", label: "Pagos por verificar", show: true, roles: ["super", "admin"], verifier: true },
    ],
  },
  {
    label: "Productos",
    items: [
      { href: "/admin/productos", label: "Productos", show: true, roles: ["super", "admin"] },
      { href: "/admin/stock", label: "Stock", show: true, roles: ["super", "admin"] },
      { href: "/admin/envios", label: "Envíos", show: features.shop, roles: ["super", "admin"] },
    ],
  },
  {
    label: "Web",
    items: [
      { href: "/admin/portada", label: "Portada y aviso", show: true, roles: ["super", "admin"] },
      { href: "/admin/articulos", label: "Artículos", show: true, roles: ["super", "admin"] },
      { href: "/admin/legales", label: "Textos legales", show: true, roles: ["super", "admin"] },
    ],
  },
  {
    label: "Ajustes",
    items: [
      { href: "/admin/configuracion", label: "Configuración", show: true, roles: ["super", "admin"] },
      { href: "/admin/usuarios", label: "Usuarios", show: true, roles: ["super"] },
      { href: "/admin/respaldos", label: "Respaldos", show: true, roles: ["super"] },
      { href: "/admin/cuenta", label: "Mi cuenta", show: true, roles: ["super", "admin", "vendedor"] },
    ],
  },
  { label: "Ayuda", items: [{ href: "/admin/ayuda", label: "Ayuda", show: true, roles: ["super", "admin", "vendedor"] }] },
];

function isCurrent(path: string | undefined, href: string) {
  if (!path) return false;
  if (href === "/admin") return path === "/admin" || path.startsWith("/admin/pedidos");
  if (href === "/admin/ventas") return path === "/admin/ventas" || (path.startsWith("/admin/ventas/") && !path.startsWith("/admin/ventas/nueva"));
  return path.startsWith(href);
}

export function PanelNav({ role, verifier, pending }: { role: Role; verifier?: boolean; pending?: number }) {
  const path = usePathname();
  return <NavLinks path={path} role={role} verifier={verifier} pending={pending} />;
}

/** Same menu without the current-page mark: the prerendered shell before the URL is known. */
export function NavLinks({ path, role, verifier, pending = 0 }: { path?: string; role?: Role; verifier?: boolean; pending?: number }) {
  const visible = groups
    .map((g) => ({ ...g, items: g.items.filter((l) => l.show && !!role && (l.roles.includes(role) || (l.verifier && verifier))) }))
    .filter((g) => g.items.length > 0);
  const active = visible.find((g) => g.items.some((l) => isCurrent(path, l.href)));
  const badge = (n: number) => (
    <span className="ml-2 inline-grid min-w-6 place-items-center rounded-full bg-yellow px-1.5 text-[0.8rem] font-bold text-ink" aria-label={`${n} por verificar`}>
      {n}
    </span>
  );
  const hasPagos = (g: (typeof visible)[number]) => g.items.some((l) => l.href === "/admin/pagos");

  return (
    <nav aria-label="Panel" className="mx-auto max-w-[80rem] px-2 sm:px-6">
      <ul className="flex min-h-11 flex-wrap gap-1">
        {visible.map((g) => (
          <li key={g.label}>
            <Link
              href={g.items[0].href}
              aria-current={g === active ? "page" : undefined}
              className="flex min-h-11 items-center border-b-4 border-transparent px-3 font-display text-[0.95rem] uppercase tracking-[0.12em] text-paper/75 no-underline hover:text-paper aria-[current=page]:border-yellow aria-[current=page]:text-paper"
            >
              {g.label}
              {hasPagos(g) && pending > 0 && badge(pending)}
            </Link>
          </li>
        ))}
      </ul>
      {active && active.items.length > 1 && (
        <ul aria-label={active.label} className="flex flex-wrap gap-1 border-t border-paper/15 pb-1">
          {active.items.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isCurrent(path, l.href) ? "page" : undefined}
                className="flex min-h-10 items-center px-3 font-display text-[0.8rem] uppercase tracking-[0.12em] text-paper/65 no-underline hover:text-paper aria-[current=page]:text-yellow"
              >
                {l.label}
                {l.href === "/admin/pagos" && pending > 0 && badge(pending)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
