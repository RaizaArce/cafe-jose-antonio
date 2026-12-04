import Link from "next/link";
import Image from "next/image";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { IconCacao, IconDiamond, IconHandshake, IconHeadset, IconLeaf, IconShield, IconTruck } from "@/components/v1/icons";
import { business } from "@/data/site";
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

// Home page (spec 4.1), following the engineer's mock-up: photo hero with the
// brush motto, values strip, products band, history + culture cards and a
// dark services band. Stock photos (docs/creditos-fotos.md) are illustrative;
// bags and products are always the shop's own photos.

const facts = [
  { Icon: IconLeaf, title: "Café de Especialidad", color: "text-wa" },
  { Icon: IconCacao, title: "Cacao Peruano", color: "text-[#b5561c]" },
  { Icon: IconDiamond, title: "Calidad Garantizada", color: "text-[#1f7f78]" },
  { Icon: IconHandshake, title: "Compromiso con el Productor", color: "text-wa" },
];

const strip = [
  { Icon: IconTruck, t: "Envíos a todo el Perú", d: "Coordinados contigo por WhatsApp" },
  { Icon: IconShield, t: "Compra Segura", d: "Yape o transferencia, verificamos tu pago" },
  { Icon: IconHeadset, t: "Atención Personalizada", d: "Te asesoramos en tu elección" },
];

const bags = [
  { src: "/img/recorte/cafe-clasico-v2.webp", alt: "Bolsa de Café José Antonio Clásico", name: "Clásico", note: "Café de especialidad · 250 g", tone: "#2a2420" },
  { src: "/img/recorte/cafe-gourmet-v2.webp", alt: "Bolsa de Café José Antonio Gourmet", name: "Gourmet", note: "Café de especialidad · 250 g", tone: "#7c2117" },
  { src: "/img/recorte/cafe-premium-v2.webp", alt: "Bolsa de Café José Antonio Premium", name: "Premium", note: "Café de especialidad · 250 g", tone: "#8a6420" },
];

export default function Home() {
  return (
    <div className="v1 min-h-dvh">
      <V1Header />

      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* ── Hero: foto a todo el ancho, lema en pincel ── */}
        <section aria-labelledby="lema" className="relative isolate overflow-hidden bg-marca">
          <Image
            src="/img/stock/hero-cerezas-cafe.jpg"
            alt="Planta de café con cerezas rojas maduras"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[60%_50%]"
          />
          <div aria-hidden className="v1-banner-shade absolute inset-0 -z-10" />
          <div className="v1-wrap flex min-h-[30rem] flex-col justify-center py-16 sm:min-h-[34rem] lg:min-h-[38rem] lg:py-20">
            <h1 id="lema" className="hero-rise max-w-[13ch] text-balance font-brush text-[clamp(2.75rem,1.6rem+4.6vw,5.5rem)] leading-[1.08] text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.45)]">
              Tradición que inspira, calidad que se disfruta
            </h1>
            <p className="mt-6 max-w-[34ch] text-[1.125rem] font-medium leading-snug text-white/95 [text-shadow:0_1px_10px_rgb(0_0_0/0.5)] sm:text-[1.3125rem]">
              Café y Cacao José Antonio, el sabor auténtico del Perú en cada taza y en cada bocado.
            </p>
            <div className="mt-9">
              <Link href="/historia" className="v1-btn v1-btn-dorado min-h-[3.25rem] px-7 text-[1rem]">
                Conoce nuestra historia <span aria-hidden className="arr">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Valores ─────────────────────────────────────────── */}
        <section aria-label="Lo que nos define" className="border-b border-kraft bg-crema-2">
          <ul className="v1-wrap grid grid-cols-2 lg:grid-cols-4">
            {facts.map(({ Icon, title, color }, i) => (
              <li
                key={title}
                className={`flex flex-col items-center gap-3 px-3 py-7 text-center sm:py-9 ${i % 2 ? "border-l border-kraft" : ""} ${i > 1 ? "border-t border-kraft lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <Icon className={`h-12 w-12 sm:h-[3.25rem] sm:w-[3.25rem] ${color}`} />
                <span className="max-w-[14ch] font-serif text-[0.9375rem] font-bold leading-snug text-cafe sm:text-[1.0625rem]">{title}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Nuestros productos: banda con fotos reales de las bolsas ── */}
        <section id="productos" aria-labelledby="productos-titulo" className="scroll-mt-24">
          <div className="v1-wrap py-[clamp(3.5rem,2.5rem+4vw,6.5rem)]">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
              <div className="min-w-0">
                <p className="v1-eyebrow">Hecho en el Perú</p>
                <h2 id="productos-titulo" className="v1-h2 mt-2 text-dorado-2">Nuestros Productos</h2>
                <p className="mt-3 max-w-[44ch] text-[1.0625rem] leading-relaxed text-cafe-2">Café, cacao y chocolates de alta calidad, con el sabor y aroma de nuestra tierra.</p>
              </div>
              <Link href="/tienda" className="v1-btn v1-btn-cafe">
                Ver Tienda <span aria-hidden className="arr">→</span>
              </Link>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3 lg:gap-6">
              {bags.map((b) => (
                <li key={b.src} className="min-w-0">
                  <Link
                    href="/tienda?categoria=cafe"
                    style={{ backgroundColor: b.tone }}
                    className="group relative isolate flex aspect-[4/5] flex-col overflow-hidden rounded-[1.25rem] text-white no-underline shadow-[0_18px_36px_-22px_rgb(46_26_13/0.6)] max-sm:aspect-[5/4]"
                  >
                    <span aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_42%,rgb(255_255_255/0.22)_0%,transparent_70%),linear-gradient(180deg,transparent_55%,rgb(0_0_0/0.35)_100%)]" />
                    <span className="relative flex-1">
                      <Image src={b.src} alt={b.alt} fill sizes="(min-width: 1024px) 22rem, (min-width: 640px) 30vw, 60vw" className="object-contain px-[18%] pb-[2%] pt-[10%] drop-shadow-[0_18px_22px_rgb(0_0_0/0.45)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]" />
                    </span>
                    <span className="flex items-end justify-between gap-3 px-5 pb-5">
                      <span>
                        <span className="block font-serif text-[1.375rem] font-bold leading-tight">{b.name}</span>
                        <span className="block text-[0.875rem] text-white/80">{b.note}</span>
                      </span>
                      <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-dorado group-hover:text-cafe">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Historia y cultura: dos tarjetas ── */}
        <section aria-label="Historia y cultura" className="v1-wrap grid gap-6 pb-[clamp(3.5rem,2.5rem+4vw,6.5rem)] md:grid-cols-2 lg:gap-8">
          <article id="historia" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="relative aspect-[4/3] bg-crema-2 sm:aspect-auto sm:min-h-[17rem]">
              <Image
                src="/img/abuelo-foto-real.jpg"
                alt="Fotografía familiar de José Sánchez Delgado, José Antonio"
                fill
                sizes="(min-width: 768px) 18rem, 100vw"
                className="v1-sepia object-cover object-[50%_25%]"
              />
            </div>
            <div className="flex min-w-0 flex-col justify-center p-6 lg:p-8">
              <h2 className="v1-h3 text-[1.5rem]!">Nuestra Historia</h2>
              <p className="mt-2 text-cafe-2">Un legado familiar que vive en cada producto.</p>
              <div className="mt-6">
                <Link href="/historia" className="v1-btn v1-btn-cafe v1-btn-sm">Conoce más <span aria-hidden className="arr">→</span></Link>
              </div>
            </div>
          </article>

          <article id="cultura" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="relative aspect-[4/3] bg-crema-2 sm:aspect-auto sm:min-h-[17rem]">
              <Image src="/img/stock/mazorca-cacao.jpg" alt="Mazorcas de cacao en la rama" fill sizes="(min-width: 768px) 18rem, 100vw" className="object-cover object-[75%_50%]" />
            </div>
            <div className="flex min-w-0 flex-col justify-center p-6 lg:p-8">
              <h2 className="v1-h3 text-[1.5rem]!">Cultura del Café y Cacao</h2>
              <p className="mt-2 text-cafe-2">Aprende, descubre y disfruta.</p>
              <div className="mt-6">
                <Link href="/cultura" className="v1-btn v1-btn-cafe v1-btn-sm">Explorar <span aria-hidden className="arr">→</span></Link>
              </div>
            </div>
          </article>
        </section>

        {/* ── Servicios ───────────────────────────────────────── */}
        <section aria-label="Cómo compras" className="bg-marca text-crema">
          <ul className="v1-wrap grid gap-7 py-10 sm:grid-cols-3 sm:gap-8 lg:py-12">
            {strip.map(({ Icon, t, d }) => (
              <li key={t} className="flex items-center gap-4 sm:justify-center">
                <Icon className="h-10 w-10 shrink-0 text-crema" />
                <span>
                  <span className="block font-serif text-[1.0625rem] font-bold leading-snug">{t}</span>
                  <span className="mt-0.5 block text-[0.875rem] text-crema/80">{d}</span>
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

