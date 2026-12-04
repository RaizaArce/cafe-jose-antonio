"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

// Menu links; the current section is highlighted (gold pill, as in the mock-up).
export function NavLinks({ mobile }: { mobile?: boolean }) {
  return <NavList mobile={mobile} path={usePathname()} />;
}

// Same list without the highlight; used while the current URL is unknown.
export function NavList({ mobile, path }: { mobile?: boolean; path: string }) {
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <ul className={mobile ? "" : "flex items-center gap-1"}>
      {sections.map((s) => (
        <li key={s.href}>
          <Link
            href={s.href}
            aria-current={active(s.href) ? "page" : undefined}
            className={
              mobile
                ? "block rounded-md px-3 py-3 text-[1.05rem] font-medium text-cafe no-underline hover:bg-crema-2 aria-[current=page]:bg-dorado aria-[current=page]:font-bold"
                : "rounded-full px-3 py-2 text-[0.98rem] font-medium text-cafe-2 no-underline hover:bg-crema-2 hover:text-cafe aria-[current=page]:bg-dorado aria-[current=page]:font-bold aria-[current=page]:text-cafe"
            }
          >
            {s.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
