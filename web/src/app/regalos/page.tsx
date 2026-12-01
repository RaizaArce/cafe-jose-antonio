import type { Metadata } from "next";
import Link from "next/link";
import { GiftFeature, GiftGrid } from "@/components/gift-list";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AskBaristaLink } from "@/components/ask-barista";

export const metadata: Metadata = {
  title: "Boxes de regalo · Café & Cacao José Antonio",
  description:
    "Boxes de regalo con café de especialidad de Jaén: Box Catedral Chiclayo, Box Catación, prensas francesas y más. Envíos a todo el Perú.",
};

export default function RegalosPage() {
  return (
    <>
      <p className="bg-night px-4 py-1.5 text-center text-[0.85rem] text-paper/90">
        Prototipo<span className="hidden sm:inline"> para presentación</span> · precios del catálogo
      </p>
      <SiteHeader />

      <main className="mx-auto max-w-[90rem] px-3 pb-16 sm:px-8">
        <nav aria-label="Ruta" className="pt-4 font-display text-[0.85rem] uppercase tracking-[0.14em] text-ink-soft">
          <Link href="/" className="text-ink-soft no-underline hover:text-ink">
            Inicio
          </Link>{" "}
          / <span className="text-ink">Regalos</span>
        </nav>

        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pt-2 pb-5 sm:pb-6">
          <h1 className="font-display font-bold leading-[0.9]" style={{ fontSize: "clamp(2.6rem, min(5vw, 8svh), 4.5rem)" }}>
            Para <span className="font-script font-bold text-caramel-ink">regalar</span>
          </h1>
          <p className="max-w-[52ch] text-[1.05rem] leading-relaxed text-ink-soft">
            Boxes armados a mano con nuestro café de especialidad de Jaén. Los preparamos en Torres Paz 792 y los enviamos
            a cualquier ciudad del Perú.
          </p>
        </header>

        <section aria-label="Box destacado" className="sheet">
          <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
            <span className="field-label">Edición especial</span>
            <span className="font-display text-[0.95rem] font-medium uppercase tracking-[0.14em]">Homenaje al Papa León XIV</span>
          </div>
          <GiftFeature />
        </section>

        <section aria-labelledby="todos-titulo" className="sheet mt-10 sm:mt-14">
          <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
            <h2 id="todos-titulo" className="field-label">Todos los boxes</h2>
            <span className="font-display text-[0.95rem] font-medium uppercase tracking-[0.14em]">Envíos a todo el Perú</span>
          </div>
          <GiftGrid />
        </section>

        <aside className="mt-10 flex flex-wrap items-center justify-between gap-6 border-2 border-ink px-5 py-6 sm:mt-14 sm:px-8">
          <div>
            <p className="font-display text-[1.6rem] font-bold leading-tight">¿Quieres armar un box a tu medida?</p>
            <p className="mt-1 font-script text-[1.4rem] text-caramel-ink">para empresas, eventos o un detalle especial</p>
          </div>
          <AskBaristaLink
            message="¡Hola! Quiero armar un box de regalo personalizado."
            className="inline-flex min-h-12 items-center border-2 border-ink px-5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-ink no-underline hover:bg-ink hover:text-paper"
          >
            Escríbenos por WhatsApp
          </AskBaristaLink>
        </aside>
      </main>

      <SiteFooter />
    </>
  );
}
