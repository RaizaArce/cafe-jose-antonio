import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Frame for the ordering pages: prototype strip, header, breadcrumb, footer.
export function ShopShell({ crumb, children }: { crumb: string; children: React.ReactNode }) {
  return (
    <>
      <p className="bg-night px-4 py-1.5 text-center text-[0.85rem] text-paper/90">
        Prototipo<span className="hidden sm:inline"> para presentación</span> · pagos de prueba, no se cobra dinero real
      </p>
      <SiteHeader />
      <main className="mx-auto max-w-[72rem] px-3 pb-16 sm:px-8">
        <nav aria-label="Ruta" className="pt-4 font-display text-[0.85rem] uppercase tracking-[0.14em] text-ink-soft">
          <Link href="/" className="text-ink-soft no-underline hover:text-ink">
            Inicio
          </Link>{" "}
          / <span className="text-ink">{crumb}</span>
        </nav>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
