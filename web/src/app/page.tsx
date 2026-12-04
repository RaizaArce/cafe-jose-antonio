import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { IconCacao, IconDiamond, IconHandshake, IconHeadset, IconLeaf, IconShield, IconTruck } from "@/components/v1/icons";
import { business } from "@/data/site";
import { listPublicCatalog, type PublicProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/v1/product-card";
import { siteUrl } from "@/lib/site-url";

// Structured data (schema.org) for search engines. No prices: they are not validated yet.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: business.name,
  url: siteUrl,
  image: `${siteUrl}/img/real/local-interior.jpg`,
  telephone: `+${business.whatsapp}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Calle Torres Paz 792",
    addressLocality: business.city,
    addressRegion: business.region,
    addressCountry: "PE",
  },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "08:00", closes: "13:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "15:00", closes: "20:00" },
  ],
  sameAs: [business.instagram, business.facebook],
};

// Home page (spec 4.1), in the engineer's mock-up order: hero, values,
// products, history and culture, services. Only the shop's own photos.

const facts = [
  { Icon: IconLeaf, title: "Café de especialidad", text: "De San Ignacio, Cajamarca" },
  { Icon: IconCacao, title: "Cacao peruano", text: "Chocolates y derivados" },
  { Icon: IconDiamond, title: "Calidad garantizada", text: "Seleccionamos cada producto" },
  { Icon: IconHandshake, title: "Compromiso con el productor", text: "Un legado desde los años 60" },
];

const featuredIds = ["clasico", "gourmet", "premium", "tableta-70"];

const strip = [
  { Icon: IconTruck, t: "Envíos a todo el Perú", d: "Coordinados contigo por WhatsApp" },
  { Icon: IconShield, t: "Compra segura", d: "Yape o transferencia, verificamos tu pago" },
  { Icon: IconHeadset, t: "Atención personalizada", d: "Te asesoramos en tu elección" },
];

export default function Home() {
  return (
    <div className="v1 min-h-dvh">
      <V1Header />

      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* ── Portada: texto a la izquierda, foto real a la derecha ── */}
        <section aria-labelledby="lema" className="v1-wrap grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:pb-24 lg:pt-20">
          <div className="min-w-0">
            <p className="v1-eyebrow">Chiclayo · desde los años 60</p>
            <h1 id="lema" className="v1-display mt-5 max-w-[14ch] font-brush! font-normal! tracking-normal! text-cafe">
              Tradición que inspira, <span className="text-dorado-2">calidad que se disfruta</span>
            </h1>
            <p className="v1-lead mt-6 max-w-[40ch]">Café de San Ignacio, cacao y chocolates peruanos, desde nuestra tienda en Chiclayo.</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/tienda" className="v1-btn v1-btn-cafe">Ver la tienda</Link>
              <Link href="/historia" className="v1-link">Nuestra historia <span aria-hidden>→</span></Link>
            </div>
          </div>
          <figure className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden bg-crema-2 lg:aspect-[4/5]">
              <Image
                src="/img/real/v60.jpg"
                alt="Gotero V60 sobre el mostrador de la tienda, con una bolsa de café José Antonio y el retrato de la marca al fondo"
                fill
                priority
                sizes="(min-width: 1024px) 34rem, 100vw"
                className="v1-grade object-cover object-[50%_35%]"
              />
            </div>
            <figcaption className="v1-caption mt-3">En nuestra tienda de la calle Torres Paz, Chiclayo.</figcaption>
          </figure>
        </section>

        {/* ── Valores ─────────────────────────────────────────── */}
        <section aria-label="Lo que nos define" className="border-y border-kraft">
          <ul className="v1-wrap grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(({ Icon, title, text }, i) => (
              <li
                key={title}
                className={`flex items-start gap-3 py-7 sm:px-6 ${i > 0 ? "border-t border-kraft sm:border-t-0" : ""} ${i > 1 ? "sm:border-t lg:border-t-0" : ""} ${i % 2 ? "sm:border-l" : "sm:pl-0"} ${i === 2 ? "lg:border-l lg:pl-6" : ""} border-kraft lg:last:pr-0`}
              >
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-cafe-3" />
                <span>
                  <span className="block font-semibold leading-snug text-cafe">{title}</span>
                  <span className="mt-0.5 block text-[0.875rem] leading-snug text-cafe-3">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Nuestros productos ──────────────────────────────── */}
        <section id="productos" aria-labelledby="productos-titulo" className="v1-section v1-wrap scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <h2 id="productos-titulo" className="v1-h2">Nuestros productos</h2>
              <p className="mt-3 max-w-[48ch] text-cafe-3">Café, cacao y chocolates de alta calidad, con el sabor y aroma de nuestra tierra.</p>
            </div>
            <Link href="/tienda" className="v1-link">Ver toda la tienda <span aria-hidden>→</span></Link>
          </div>
          <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
            <Featured />
          </Suspense>
        </section>

        {/* ── Historia y cultura: dos bloques editoriales alternados ── */}
        <section aria-label="Historia y cultura" className="v1-wrap space-y-20 pb-[clamp(4rem,3rem+5vw,8rem)] lg:space-y-28">
          <article id="historia" className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 lg:gap-20">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[30rem] overflow-hidden bg-crema-2">
              <Image
                src="/img/abuelo-foto-real.jpg"
                alt="Fotografía familiar en blanco y negro de José Sánchez Delgado, José Antonio"
                fill
                sizes="(min-width: 768px) 30rem, 100vw"
                className="v1-bw object-cover object-[50%_30%]"
              />
            </div>
            <div className="min-w-0">
              <p className="v1-eyebrow">Nuestra historia</p>
              <h2 className="v1-h2 mt-3 max-w-[18ch]">Un legado familiar que vive en cada producto</h2>
              <p className="v1-prose mt-5 text-cafe-2">
                José Sánchez Delgado, José Antonio, compró, produjo y vendió café en Chota, Cajamarca, desde los años 60. Hoy su
                familia sigue el camino desde Chiclayo, con su rostro en la marca.
              </p>
              <Link href="/historia" className="v1-link mt-7">Conoce nuestra historia <span aria-hidden>→</span></Link>
            </div>
          </article>

          <article id="cultura" className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 lg:gap-20">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[30rem] overflow-hidden bg-crema-2 md:order-2">
              <Image src="/img/real/prensa.jpg" alt="Prensa francesa sobre el mostrador de la tienda" fill sizes="(min-width: 768px) 30rem, 100vw" className="v1-grade object-cover object-[50%_60%]" />
            </div>
            <div className="min-w-0 md:order-1">
              <p className="v1-eyebrow">Cultura del café y cacao</p>
              <h2 className="v1-h2 mt-3 max-w-[18ch]">Aprende, descubre y disfruta</h2>
              <p className="v1-prose mt-5 text-cafe-2">Métodos de preparación, recetas con cacao y lo que dice la evidencia sobre los mitos del café.</p>
              <Link href="/cultura" className="v1-link mt-7">Explorar artículos <span aria-hidden>→</span></Link>
            </div>
          </article>
        </section>

        {/* ── Servicios ───────────────────────────────────────── */}
        <section aria-label="Cómo compras" className="bg-marca text-crema">
          <ul className="v1-wrap grid gap-8 py-12 sm:grid-cols-3 sm:gap-10 lg:py-14">
            {strip.map(({ Icon, t, d }) => (
              <li key={t} className="flex items-start gap-4">
                <Icon className="h-7 w-7 shrink-0 text-dorado" />
                <span>
                  <span className="block font-semibold leading-snug">{t}</span>
                  <span className="mt-1 block text-[0.875rem] text-crema/75">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <V1Footer />
    </div>
  );
}

async function Featured() {
  const catalog = await listPublicCatalog();
  const items = featuredIds.map((id) => catalog.find((p) => p.id === id)).filter((p): p is PublicProduct => !!p);
  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </ul>
  );
}
