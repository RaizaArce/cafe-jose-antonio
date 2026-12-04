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
      subtitle="Un legado familiar que sigue vivo."
      image="/img/real/local-interior.jpg"
      aside={
        <figure className="hidden w-[11rem] rotate-2 bg-crema p-2 pb-3 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7)] sm:block lg:w-[13rem]">
          <div className="relative aspect-[460/520] overflow-hidden">
            <Image src="/img/abuelo-foto-real.jpg" alt="" fill sizes="13rem" className="object-cover sepia-[.35]" />
          </div>
          <figcaption className="mt-2 text-center font-brush text-[1.05rem] text-cafe">José Antonio</figcaption>
        </figure>
      }
    >
      <section className="mx-auto grid max-w-[72rem] items-start gap-10 px-4 py-12 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <figure className="mx-auto w-full max-w-[18rem]">
          <div className="v1-card relative aspect-[4/5] overflow-hidden bg-[#2a2420]">
            <Image src="/img/abuelo-foto-real.jpg" alt="Fotografía familiar en blanco y negro de José Sánchez Delgado" fill sizes="18rem" className="object-cover object-[50%_30%] sepia-[.35]" />
          </div>
          <figcaption className="v1-caption mt-2">José Sánchez Delgado. Fotografía familiar original.</figcaption>
        </figure>
        <div className="max-w-[62ch]">
          <h2 className="text-[1.8rem] font-extrabold leading-tight">El origen de nuestra marca</h2>
          <ol className="mt-6 border-l-2 border-dorado">
            {timeline.map((t) => (
              <li key={t.when} className="relative pb-7 pl-6 last:pb-0">
                <span aria-hidden className="absolute -left-[0.45rem] top-1.5 h-3 w-3 rounded-full bg-dorado-2" />
                <h3 className="text-[1.15rem] font-extrabold text-cafe">{t.when}</h3>
                <p className="mt-1 text-[1.08rem] leading-relaxed text-cafe-2">{t.what}</p>
              </li>
            ))}
          </ol>
          <Link href="/tienda" className="v1-btn v1-btn-cafe mt-8">Conoce nuestros productos <span aria-hidden>→</span></Link>
        </div>
      </section>

      <section aria-labelledby="video-titulo" className="bg-cafe text-crema">
        <div className="mx-auto grid max-w-[72rem] items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div>
            <h2 id="video-titulo" className="text-[1.8rem] font-extrabold leading-tight">Un homenaje que perdura</h2>
            <p className="mt-3 max-w-[46ch] text-[1.08rem] text-crema/85">
              Un montaje con fotos de la familia. El video solo empieza cuando tú lo reproduces.
            </p>
            <blockquote className="mt-6 border-l-4 border-dorado pl-4 font-brush text-[1.5rem] leading-snug text-dorado">
              “El café y el cacao son más que un producto, son parte de nuestra identidad.”
            </blockquote>
          </div>
          <StoryVideo className="lg:h-[36rem]" />
        </div>
      </section>
    </PageShell>
  );
}
