import type { Metadata } from "next";
import Image from "next/image";
import { PageShell } from "@/components/v1/page-shell";

export const metadata: Metadata = {
  title: "Cultura del café y cacao · Café & Cacao José Antonio",
  description: "Métodos de preparación, recetas con cacao y mitos sobre el café.",
};

const lines = [
  { t: "Café", d: "Del grano a la taza." },
  { t: "Cacao", d: "Del fruto al chocolate." },
  { t: "Métodos", d: "V60, prensa francesa, moka y más." },
  { t: "Recetas", d: "Bebidas y postres con café y cacao." },
  { t: "Mitos", d: "Lo que dice la evidencia." },
];

// Base for spec 4.4; phase 5 adds the articles.
export default function CulturaPage() {
  return (
    <PageShell title="Cultura del café y cacao" subtitle="Aprende, descubre y disfruta." image="/img/real/v60.jpg">
      <section className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {lines.map((l) => (
            <li key={l.t} className="v1-card p-5">
              <h2 className="text-[1.25rem] font-extrabold">{l.t}</h2>
              <p className="mt-1 text-cafe-3">{l.d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 grid items-center gap-8 md:grid-cols-2">
          <div className="v1-card relative aspect-[4/3] overflow-hidden">
            <Image src="/img/real/prensa.jpg" alt="Preparación con prensa francesa" fill sizes="(min-width: 768px) 45vw, 100vw" className="v1-grade object-cover" />
          </div>
          <div>
            <h2 className="text-[1.8rem] font-extrabold leading-tight">Muy pronto: artículos y guías</h2>
            <p className="mt-3 max-w-[48ch] text-[1.1rem] text-cafe-2">
              Estamos preparando guías de preparación, recetas y artículos revisados. Mientras tanto, pregúntanos por WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
