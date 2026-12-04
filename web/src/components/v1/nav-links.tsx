"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

// Menu links; the current section is highlighted (mustard pill).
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
                ? "block rounded-xl px-4 py-3 text-[1rem] font-semibold text-cafe no-underline hover:bg-crema-2 aria-[current=page]:bg-dorado aria-[current=page]:text-cafe"
                : "block whitespace-nowrap rounded-full px-3 py-2 text-[0.875rem] font-semibold text-cafe-2 no-underline transition-colors hover:bg-crema-2 hover:text-cafe aria-[current=page]:bg-dorado aria-[current=page]:text-cafe aria-[current=page]:shadow-[0_1px_2px_rgb(46_26_13/0.15)]"
            }
          >
            {s.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
