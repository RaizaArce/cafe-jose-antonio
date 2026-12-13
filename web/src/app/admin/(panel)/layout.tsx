import { panelAppMeta, panelViewport } from "@/lib/panel-meta";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { logout } from "../actions";
import { Suspense } from "react";
import { NavLinks, PanelNav } from "./panel-nav";
import { canVerify, currentStaff } from "@/lib/admin-auth";
import { countToVerify } from "@/lib/payments-review";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { ...panelAppMeta, title: "Panel · Café & Cacao José Antonio" };
export const viewport = panelViewport;

// On the panel subdomain "/" is the panel itself, so the shop needs its full address.
const webUrl = process.env.PANEL_HOST ? siteUrl : "/";

async function RoleNav() {
  const me = await currentStaff();
  if (!me) return <NavLinks />;
  const verifier = canVerify(me);
  return <PanelNav role={me.role} verifier={verifier} pending={verifier ? await countToVerify() : 0} />;
}

// Static chrome only. Each page checks the session itself, inside Suspense.
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b-2 border-ink bg-night text-paper print:hidden">
        <div className="mx-auto flex max-w-[80rem] items-center gap-4 px-4 py-2.5 sm:px-8">
          <Link href="/admin/inicio" className="flex items-center gap-3 text-paper no-underline">
            <span className="relative block h-10 w-10 shrink-0 overflow-hidden border-2 border-paper bg-yellow">
              <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" />
            </span>
            <span className="font-display text-[1.05rem] font-bold uppercase tracking-[0.12em]">Panel</span>
          </Link>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <a href={webUrl} target="_blank" rel="noopener" className="px-2 py-2 font-display text-[0.9rem] uppercase tracking-[0.12em] text-paper/85 no-underline hover:text-paper">
              Ver web
            </a>
            <form action={logout}>
              <button className="min-h-11 border-2 border-paper/60 px-3 font-display text-[0.85rem] uppercase tracking-[0.12em] text-paper hover:border-paper">
                Salir
              </button>
            </form>
          </div>
        </div>
        <Suspense fallback={<NavLinks />}>
          <RoleNav />
        </Suspense>
      </header>
      <main className="mx-auto max-w-[80rem] px-3 pt-6 pb-16 sm:px-8">{children}</main>
    </div>
  );
}
