"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

// Menu links; the current section is highlighted (gold underline).
export function NavLinks({ mobile }: { mobile?: boolean }) {
  return <NavList mobile={mobile} path={usePathname()} />;
}

// Same list without the highlight; used while the current URL is unknown.
export function NavList({ mobile, path }: { mobile?: boolean; path: string }) {
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <ul className={mobile ? "" : "flex items-center gap-0.5"}>
      {sections.map((s) => (
        <li key={s.href}>
          <Link
            href={s.href}
            aria-current={active(s.href) ? "page" : undefined}
            onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
            className={
              mobile
                ? "block border-l-2 border-transparent px-3 py-3 text-[1rem] font-medium text-cafe no-underline hover:bg-crema-2 aria-[current=page]:border-dorado aria-[current=page]:font-semibold"
                : "block border-b-2 border-transparent px-2.5 py-2 text-[0.9375rem] font-medium text-cafe-3 no-underline hover:text-cafe aria-[current=page]:border-dorado aria-[current=page]:text-cafe"
            }
          >
            {s.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
