"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { features } from "@/lib/features";


const links = [
  { href: "/admin", label: "Pedidos", show: features.shop },
  { href: "/admin/productos", label: "Productos", show: true },
  { href: "/admin/envios", label: "Envíos", show: features.shop },
  { href: "/admin/mensajes", label: "Mensajes", show: true },
].filter((l) => l.show);

export function PanelNav() {
  const path = usePathname();
  return <NavLinks path={path} />;
}

/** Same menu without the current-page mark: the prerendered shell before the URL is known. */
export function NavLinks({ path }: { path?: string }) {
  const current = (href: string) =>
    !!path && (href === "/admin" ? path === "/admin" || path.startsWith("/admin/pedidos") : path.startsWith(href));
  return (
    <nav aria-label="Panel" className="mx-auto flex max-w-[80rem] gap-1 px-2 sm:px-6">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={current(l.href) ? "page" : undefined}
          className="flex min-h-11 items-center border-b-4 border-transparent px-3 font-display text-[0.92rem] uppercase tracking-[0.12em] text-paper/75 no-underline hover:text-paper aria-[current=page]:border-yellow aria-[current=page]:text-paper"
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
