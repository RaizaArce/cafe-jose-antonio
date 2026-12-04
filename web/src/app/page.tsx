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

// Home page (spec 4.1), after the engineer's mock-up. Editorial layout:
// faithful to the mock-up structure, with the shop's own photos (colour-graded, never AI).

const facts = [
  { Icon: IconLeaf, title: "Café de especialidad", text: "De San Ignacio, Cajamarca" },
  { Icon: IconCacao, title: "Cacao peruano", text: "Chocolates y derivados" },
  { Icon: IconDiamond, title: "Calidad garantizada", text: "Seleccionamos cada producto" },
  { Icon: IconHandshake, title: "Compromiso con el productor", text: "Un legado desde los años 60" },
];

const bags = [
  { src: "/img/real/cafe-clasico.jpg", alt: "Bolsa de café José Antonio Clásico" },
  { src: "/img/real/cafe-gourmet.jpg", alt: "Bolsa de café José Antonio Gourmet" },
  { src: "/img/real/cafe-premium.jpg", alt: "Bolsa de café José Antonio Premium" },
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
      <p className="bg-cafe px-4 py-1 text-center text-xs text-crema/75">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />

      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {/* ── Portada (maqueta: foto a todo el ancho, lema en letra pincel) ── */}
        <section aria-labelledby="lema" className="relative isolate overflow-hidden bg-cafe">
          <Image
            src="/img/real/local-interior.jpg"
            alt="Interior de la tienda José Antonio en Chiclayo, con mural de granos de café y lámparas de soga"
            fill
            priority
            sizes="100vw"
            className="v1-grade -z-10 object-cover object-[70%_40%]"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(28_14_6/0.78)_0%,rgb(28_14_6/0.45)_55%,rgb(28_14_6/0.05)_100%)] max-sm:bg-none max-sm:bg-[rgb(28_14_6/0.62)]" />
          <div className="mx-auto flex min-h-[clamp(26rem,68svh,38rem)] max-w-[84rem] flex-col justify-center px-4 py-16 sm:px-8">
            <h1 id="lema" className="max-w-[15ch] font-brush leading-[1.1] text-crema [text-shadow:0_2px_12px_rgb(0_0_0/0.35)]" style={{ fontSize: "clamp(2.4rem, 5.6vw, 4.8rem)" }}>
              Tradición que inspira, calidad que se disfruta
            </h1>
            <p className="mt-5 max-w-[40ch] text-[1.15rem] leading-relaxed text-crema [text-shadow:0_1px_8px_rgb(0_0_0/0.4)] sm:text-[1.3rem]">
              Café y Cacao José Antonio: café de San Ignacio, cacao y chocolates peruanos, en cada taza y en cada bocado.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[30rem]:flex-row min-[30rem]:flex-wrap">
              <Link href="/historia" className="v1-btn v1-btn-dorado">Conoce nuestra historia <span aria-hidden>→</span></Link>
              <a href="#productos" className="v1-btn v1-btn-linea text-crema">Ver productos</a>
            </div>
          </div>
        </section>

        {/* ── Valores ─────────────────────────────────────────── */}
        <section aria-label="Lo que nos define" className="border-b border-kraft bg-[#fffdf8]">
          <ul className="mx-auto grid max-w-[84rem] grid-cols-1 min-[26.25rem]:grid-cols-2 lg:grid-cols-4">
            {facts.map(({ Icon, title, text }, i) => (
              <li
                key={title}
                className={`flex flex-col items-center px-4 py-8 text-center ${i > 0 ? "max-[26.24rem]:border-t" : ""} border-kraft ${i % 2 ? "min-[26.25rem]:border-l" : ""} ${i > 1 ? "min-[26.25rem]:border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <Icon className="h-10 w-10 text-cafe" />
                <span className="mt-2 font-bold leading-tight text-cafe">{title}</span>
                <span className="mt-0.5 text-[0.92rem] leading-snug text-cafe-3">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Nuestros productos ──────────────────────────────── */}
        <section id="productos" aria-labelledby="productos-titulo" className="mx-auto max-w-[84rem] scroll-mt-24 px-4 py-16 sm:px-8 lg:py-24">
          <div className="grid items-center gap-8 overflow-hidden rounded-lg border border-kraft bg-crema-2 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="px-6 pt-8 sm:px-10 lg:py-12">
              <p className="v1-eyebrow">Tienda</p>
              <h2 id="productos-titulo" className="v1-h2 mt-2">
                Nuestros productos
              </h2>
              <p className="mt-3 max-w-[34ch] text-[1.1rem] leading-relaxed text-cafe-2">
                Café, cacao y chocolates de alta calidad, con el sabor y aroma de nuestra tierra.
              </p>
              <Link href="/tienda" className="v1-btn v1-btn-cafe mt-6">Ver tienda <span aria-hidden>→</span></Link>
            </div>
            <ul className="grid grid-cols-3 gap-3 px-4 pb-6 sm:gap-4 sm:px-8 lg:py-8 lg:pl-0">
              {bags.map((b, i) => (
                <li key={b.src} className={`relative aspect-[3/4] overflow-hidden rounded-md border border-kraft bg-crema ${i === 1 ? "lg:-translate-y-3" : ""}`}>
                  <Image src={b.src} alt={b.alt} fill sizes="(min-width: 1024px) 15rem, 30vw" className="v1-grade object-cover object-[62%_62%]" />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-16 flex flex-wrap items-end justify-between gap-3 border-b border-kraft pb-3">
            <h3 className="text-[clamp(1.35rem,1.1rem+0.8vw,1.75rem)] font-bold tracking-tight">Productos destacados</h3>
            <Link href="/tienda" className="font-semibold text-cafe underline-offset-4 hover:underline">Ver todos <span aria-hidden>→</span></Link>
          </div>
          <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
            <Featured />
          </Suspense>
        </section>

        {/* ── Historia y cultura (dos tarjetas, como en la maqueta) ── */}
        <section aria-label="Historia y cultura" className="bg-crema-2">
          <div className="mx-auto grid max-w-[84rem] gap-6 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
            <article id="historia" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="relative aspect-[4/3] bg-[#2a2420] sm:aspect-auto sm:min-h-[18rem]">
                <Image
                  src="/img/abuelo-foto-real.jpg"
                  alt="Fotografía familiar en blanco y negro de José Sánchez Delgado, José Antonio"
                  fill
                  sizes="(min-width: 1024px) 18rem, (min-width: 640px) 40vw, 100vw"
                  className="object-cover object-[50%_30%] sepia-[.35]"
                />
              </div>
              <div className="flex flex-col p-6 sm:p-7">
                <h2 className="text-[1.6rem] font-bold leading-tight tracking-tight">Nuestra historia</h2>
                <p className="mb-5 mt-2 text-[1.05rem] leading-relaxed text-cafe-2">
                  Un legado familiar que vive en cada producto. José Antonio compró, produjo y vendió café en Chota, Cajamarca,
                  desde los años 60.
                </p>
                <Link href="/historia" className="v1-btn v1-btn-cafe mt-auto w-fit">Conoce más <span aria-hidden>→</span></Link>
              </div>
            </article>

            <article id="cultura" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[18rem]">
                <Image src="/img/real/v60.jpg" alt="Preparación de café con gotero V60" fill sizes="(min-width: 1024px) 18rem, (min-width: 640px) 40vw, 100vw" className="v1-grade object-cover" />
              </div>
              <div className="flex flex-col p-6 sm:p-7">
                <h2 className="text-[1.6rem] font-bold leading-tight tracking-tight">Cultura del café y cacao</h2>
                <p className="mb-5 mt-2 text-[1.05rem] leading-relaxed text-cafe-2">
                  Aprende, descubre y disfruta: métodos de preparación, recetas con cacao y mitos sobre el café.
                </p>
                <Link href="/cultura" className="v1-btn v1-btn-cafe mt-auto w-fit">Explorar <span aria-hidden>→</span></Link>
              </div>
            </article>
          </div>
        </section>

        {/* ── Franja de servicio ──────────────────────────────── */}
        <section id="asistente" aria-label="Cómo compras" className="scroll-mt-24 bg-cafe text-crema">
          <ul className="mx-auto grid max-w-[84rem] gap-5 px-4 py-7 sm:grid-cols-3 sm:px-8">
            {strip.map(({ Icon, t, d }) => (
              <li key={t} className="flex items-center gap-3 sm:justify-center">
                <Icon className="h-8 w-8 shrink-0 text-dorado" />
                <span>
                  <span className="block font-bold leading-tight">{t}</span>
                  <span className="block text-[0.92rem] text-crema/75">{d}</span>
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
    <ul className="mt-5 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </ul>
  );
}
