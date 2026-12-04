import type { Metadata } from "next";
import Image from "next/image";
import { PageShell } from "@/components/v1/page-shell";

export const metadata: Metadata = {
  title: "Nuestra historia · Café & Cacao José Antonio",
  description: "José Sánchez Delgado, José Antonio, y el café de Chota, Cajamarca.",
};

// Base for spec 4.2; phase 4 adds the timeline, family photos and the video.
export default function HistoriaPage() {
  return (
    <PageShell title="Nuestra historia" subtitle="Un legado familiar que sigue vivo.">
      <section className="mx-auto grid max-w-[72rem] items-start gap-10 px-4 py-12 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <figure className="mx-auto w-full max-w-[18rem]">
          <div className="v1-card relative aspect-[4/5] overflow-hidden bg-[#2a2420]">
            <Image src="/img/abuelo-foto-real.jpg" alt="Fotografía familiar en blanco y negro de José Sánchez Delgado" fill sizes="18rem" className="object-cover object-[50%_30%] sepia-[.35]" />
          </div>
          <figcaption className="v1-caption mt-2">José Sánchez Delgado. Fotografía familiar original.</figcaption>
        </figure>
        <div className="max-w-[62ch] text-[1.1rem] leading-relaxed text-cafe-2">
          <h2 className="text-[1.8rem] font-extrabold leading-tight text-cafe">El origen de nuestra marca</h2>
          <p className="mt-4">
            José Sánchez Delgado, conocido como José Antonio, compró, produjo y vendió café en Chota, Cajamarca, durante los
            años 60, 70 y comienzos de los 80.
          </p>
          <p className="mt-4">
            Su rostro es el del logo de la marca. Hoy su familia retoma ese camino desde Chiclayo, con café de San Ignacio,
            cacao y chocolates peruanos.
          </p>
          <blockquote className="mt-8 border-l-4 border-dorado pl-4 font-brush text-[1.5rem] leading-snug text-cafe">
            Tradición que inspira, calidad que se disfruta.
          </blockquote>
        </div>
      </section>
    </PageShell>
  );
}
