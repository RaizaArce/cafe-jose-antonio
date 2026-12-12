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
      compactFooter
      title="Nuestra Historia"
      highlight="Historia"
      subtitle="Un legado familiar que sigue vivo"
      image="/img/stock/cafetal-ladera.jpg"
      imageAlt=""
      imagePosition="50% 60%"
      aside={
        <figure className="mx-auto w-full max-w-[17rem] lg:mx-0 lg:justify-self-end">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-crema-2 shadow-[0_24px_48px_-20px_rgb(0_0_0/0.7)] ring-4 ring-white/85">
            <Image
              src="/img/abuelo-foto-real.jpg"
              alt="Fotografía familiar de José Sánchez Delgado, José Antonio"
              fill
              priority
              sizes="(min-width: 1024px) 17rem, 70vw"
              className="v1-sepia object-cover object-[50%_30%]"
            />
          </div>
          <figcaption className="mt-3 text-[0.8125rem] text-white/85">José Sánchez Delgado. Fotografía familiar original.</figcaption>
        </figure>
      }
    >
      <section aria-labelledby="origen" className="v1-section v1-wrap">
        <div className="v1-card grid items-center overflow-hidden md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0 p-6 sm:p-10 lg:p-12">
            <h2 id="origen" className="v1-h2">El origen de nuestra marca</h2>
            <p className="v1-prose mt-5 text-[1.0625rem] leading-relaxed text-cafe-2">
              José Sánchez Delgado, conocido como José Antonio, compró, produjo y vendió café en Chota, Cajamarca, desde los
              años 60. Su esfuerzo y dedicación dejaron un legado que hoy nos inspira: su familia sigue el camino desde
              Chiclayo, con su rostro en la marca.
            </p>
            <a href="#linea" className="v1-btn v1-btn-cafe v1-btn-sm mt-7">Conoce más sobre su historia <span aria-hidden className="arr">→</span></a>
          </div>
          <div className="relative aspect-[4/3] bg-crema-2 md:aspect-auto md:h-full md:min-h-[22rem]">
            <Image
              src="/img/abuelo-foto-real.jpg"
              alt="José Sánchez Delgado en una fotografía familiar en blanco y negro"
              fill
              sizes="(min-width: 768px) 30rem, 100vw"
              className="v1-bw object-cover object-[50%_28%]"
            />
          </div>
        </div>

        <h2 id="linea" className="v1-h2 mt-20 scroll-mt-32">Nuestro camino</h2>
        <ol className="relative mt-10 space-y-5 border-l-2 border-dorado pl-6 sm:pl-10">
          {timeline.map((t) => (
            <li key={t.when} className="relative">
              <span aria-hidden className="absolute -left-[2.0625rem] top-6 h-4 w-4 rounded-full border-4 border-hueso bg-dorado sm:-left-[3.0625rem]" />
              <div className="v1-card grid gap-2 p-5 sm:p-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
                <h3 className="font-serif text-[1.5rem] font-extrabold leading-tight text-dorado-2">{t.when}</h3>
                <p className="v1-prose text-[1.0625rem] leading-relaxed text-cafe-2">{t.what}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link href="/tienda" className="v1-btn v1-btn-dorado mt-12">Conoce nuestros productos <span aria-hidden className="arr">→</span></Link>
      </section>

      <section aria-labelledby="homenaje" className="bg-crema-2">
        <div className="v1-wrap v1-section grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="min-w-0 text-center lg:text-left">
            <h2 id="homenaje" className="v1-h2">Un homenaje que perdura</h2>
            <blockquote className="mx-auto mt-6 max-w-[34ch] font-serif text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] font-semibold italic leading-snug text-cafe-2 lg:mx-0">
              “El café y el cacao son más que un producto, son parte de nuestra identidad.”
            </blockquote>
            <p className="v1-prose mx-auto mt-6 text-cafe-3 lg:mx-0">
              Un montaje con fotos de la familia. El video solo empieza cuando tú lo reproduces.
            </p>
          </div>
          <StoryVideo className="lg:h-[36rem]" />
        </div>
      </section>
    </PageShell>
  );
}
