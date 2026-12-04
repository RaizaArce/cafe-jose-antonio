import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { StoryVideo } from "@/components/story-video";
import { PageShell } from "@/components/v1/page-shell";

export const metadata: Metadata = {
  title: "Nuestra historia · Café & Cacao José Antonio",
  description: "José Sánchez Delgado, José Antonio, compró, produjo y vendió café en Chota, Cajamarca, desde los años 60.",
};

// Spec 4.2. Only facts the family has confirmed; family photos are added as they arrive.
const timeline = [
  { when: "Años 60", what: "En Chota, Cajamarca, José Sánchez Delgado, conocido como José Antonio, empieza a comprar y vender café." },
  { when: "Años 70", what: "Sigue comprando, produciendo y vendiendo café en Chota." },
  { when: "Comienzos de los 80", what: "Continúa con el café hasta inicios de la década." },
  { when: "Hoy", what: "Su familia retoma el camino desde Chiclayo, con su rostro en la marca: café de San Ignacio, cacao y chocolates peruanos." },
];

export default function HistoriaPage() {
  return (
    <PageShell
      title="Nuestra historia"
      eyebrow="Desde los años 60"
      subtitle="Un legado familiar que sigue vivo: del café de Chota, Cajamarca, a nuestra tienda en Chiclayo."
      aside={
        <figure className="mx-auto w-full max-w-[26rem] lg:mx-0 lg:justify-self-end">
          <div className="relative aspect-[4/5] overflow-hidden bg-crema-2">
            <Image
              src="/img/abuelo-foto-real.jpg"
              alt="Fotografía familiar en blanco y negro de José Sánchez Delgado, José Antonio"
              fill
              priority
              sizes="(min-width: 1024px) 26rem, 100vw"
              className="v1-bw object-cover object-[50%_30%]"
            />
          </div>
          <figcaption className="v1-caption mt-3">José Sánchez Delgado. Fotografía familiar original.</figcaption>
        </figure>
      }
    >
      <section aria-labelledby="origen" className="v1-section v1-wrap">
        <h2 id="origen" className="v1-h2">El origen de nuestra marca</h2>
        <ol className="mt-12 border-t border-kraft">
          {timeline.map((t) => (
            <li key={t.when} className="grid gap-2 border-b border-kraft py-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10">
              <h3 className="font-serif text-[2rem] font-semibold leading-tight text-dorado-2">{t.when}</h3>
              <p className="v1-prose text-[1.125rem] leading-relaxed text-cafe-2 md:pt-2">{t.what}</p>
            </li>
          ))}
        </ol>
        <Link href="/tienda" className="v1-btn v1-btn-cafe mt-12">Conoce nuestros productos</Link>
      </section>

      <section aria-labelledby="video-titulo" className="bg-marca text-crema">
        <div className="v1-wrap v1-section grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="min-w-0">
            <p className="v1-eyebrow text-crema/70">Video</p>
            <h2 id="video-titulo" className="v1-h2 mt-3">Un homenaje que perdura</h2>
            <p className="v1-prose mt-4 text-crema/80">
              Un montaje con fotos de la familia. El video solo empieza cuando tú lo reproduces.
            </p>
          </div>
          <StoryVideo className="lg:h-[36rem]" />
        </div>
      </section>

      <section aria-label="Cita" className="v1-section v1-wrap">
        <blockquote className="mx-auto max-w-[40rem] border-y border-kraft py-10 text-center font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] italic leading-snug text-cafe">
          “El café y el cacao son más que un producto, son parte de nuestra identidad.”
        </blockquote>
      </section>
    </PageShell>
  );
}
