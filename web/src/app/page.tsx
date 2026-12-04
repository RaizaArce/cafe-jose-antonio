import Image from "next/image";
import { Suspense } from "react";
import { BuyButton } from "@/components/v1/buy-button";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { IconChat, IconHat, IconMountain, IconShop, IconTruck, IconWallet, IconWhatsApp } from "@/components/v1/icons";
import { business } from "@/data/site";
import { listPublicCatalog, type PublicProduct } from "@/lib/catalog";
import { formatCents } from "@/lib/money";

// Home page (spec 4.1), after the engineer's mock-up. Editorial layout:
// faithful to the mock-up structure, with the shop's own photos (colour-graded, never AI).

const facts = [
  { Icon: IconMountain, title: "Café de San Ignacio", text: "Cajamarca, Perú" },
  { Icon: IconHat, title: "Desde los años 60", text: "El legado del abuelo" },
  { Icon: IconShop, title: "Tienda en Chiclayo", text: business.address.replace("Calle ", "") },
  { Icon: IconChat, title: "Atención personal", text: "Te asesoramos por WhatsApp" },
];

const featuredIds = ["clasico", "gourmet", "premium", "tableta-70"];

const strip = [
  { Icon: IconTruck, t: "Envíos a todo el Perú", d: "Coordinados contigo" },
  { Icon: IconWallet, t: "Yape o transferencia", d: "Verificamos tu pago" },
  { Icon: IconWhatsApp, t: "Compra por WhatsApp", d: "Te respondemos con el total" },
];

export default function Home() {
  return (
    <div className="v1 min-h-dvh">
      <p className="bg-cafe px-4 py-1.5 text-center text-[0.85rem] text-crema/85">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />

      <main>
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
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(28_14_6/0.92)_0%,rgb(28_14_6/0.78)_45%,rgb(28_14_6/0.25)_100%)]" />
          <div className="mx-auto flex min-h-[clamp(26rem,68svh,38rem)] max-w-[84rem] flex-col justify-center px-4 py-16 sm:px-8">
            <h1 id="lema" className="max-w-[15ch] font-brush leading-[1.1] text-crema" style={{ fontSize: "clamp(2.4rem, 5.6vw, 4.8rem)" }}>
              Tradición que inspira, calidad que se disfruta
            </h1>
            <p className="mt-5 max-w-[40ch] text-[1.15rem] leading-relaxed text-crema/90 sm:text-[1.3rem]">
              Café y Cacao José Antonio: café de San Ignacio, cacao y chocolates peruanos, en cada taza y en cada bocado.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#historia" className="v1-btn v1-btn-dorado">Conoce nuestra historia <span aria-hidden>→</span></a>
              <a href="#productos" className="v1-btn v1-btn-linea text-crema">Ver productos</a>
            </div>
          </div>
        </section>

        {/* ── Valores ─────────────────────────────────────────── */}
        <section aria-label="Lo que nos define" className="border-b border-kraft bg-crema-2">
          <ul className="mx-auto grid max-w-[84rem] grid-cols-2 lg:grid-cols-4">
            {facts.map(({ Icon, title, text }, i) => (
              <li
                key={title}
                className={`flex flex-col items-center px-4 py-7 text-center ${i % 2 ? "border-l border-kraft" : ""} ${i > 1 ? "border-t border-kraft lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <Icon className="h-9 w-9 text-dorado-2" />
                <span className="mt-2 font-bold leading-tight text-cafe">{title}</span>
                <span className="mt-0.5 text-[0.92rem] leading-snug text-cafe-3">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Nuestros productos ──────────────────────────────── */}
        <section id="productos" aria-labelledby="productos-titulo" className="mx-auto max-w-[84rem] scroll-mt-24 px-4 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="productos-titulo" className="text-[2.2rem] font-extrabold leading-tight text-dorado-2 sm:text-[2.6rem]">
                Nuestros productos
              </h2>
              <p className="mt-2 max-w-[46ch] text-[1.1rem] text-cafe-2">
                Café, cacao y chocolates con el sabor y aroma de nuestra tierra.
              </p>
            </div>
            <a href="/anterior#cafes" className="v1-btn v1-btn-cafe">Ver tienda <span aria-hidden>→</span></a>
          </div>
          <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
            <Featured />
          </Suspense>
        </section>

        {/* ── Historia y cultura (dos tarjetas, como en la maqueta) ── */}
        <section aria-label="Historia y cultura" className="bg-crema-2">
          <div className="mx-auto grid max-w-[84rem] gap-6 px-4 py-14 sm:px-8 lg:grid-cols-2">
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
                <h2 className="text-[1.7rem] font-extrabold leading-tight">Nuestra historia</h2>
                <p className="mt-2 text-[1.05rem] leading-relaxed text-cafe-2">
                  Un legado familiar que vive en cada producto. José Antonio compró, produjo y vendió café en Chota, Cajamarca,
                  desde los años 60.
                </p>
                <a href="/anterior#historia" className="v1-btn v1-btn-cafe mt-5 w-fit">Conoce más <span aria-hidden>→</span></a>
              </div>
            </article>

            <article id="cultura" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[18rem]">
                <Image src="/img/real/v60.jpg" alt="Preparación de café con gotero V60" fill sizes="(min-width: 1024px) 18rem, (min-width: 640px) 40vw, 100vw" className="v1-grade object-cover" />
              </div>
              <div className="flex flex-col p-6 sm:p-7">
                <h2 className="text-[1.7rem] font-extrabold leading-tight">Cultura del café y cacao</h2>
                <p className="mt-2 text-[1.05rem] leading-relaxed text-cafe-2">
                  Aprende, descubre y disfruta: métodos de preparación, recetas con cacao y mitos sobre el café.
                </p>
                <a href="/anterior#preparaciones" className="v1-btn v1-btn-cafe mt-5 w-fit">Explorar <span aria-hidden>→</span></a>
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

function priceLine(p: PublicProduct) {
  const priced = p.presentations.filter((s) => s.priceCents !== null);
  if (!priced.length) return { text: "Precio por confirmar", from: null as null | (typeof priced)[number] };
  const cheapest = priced.reduce((a, b) => ((a.priceCents ?? 0) <= (b.priceCents ?? 0) ? a : b));
  const prefix = p.presentations.length > 1 ? "Desde " : "";
  return { text: `${prefix}${formatCents(cheapest.priceCents!)}`, from: cheapest };
}

async function Featured() {
  const catalog = await listPublicCatalog();
  const items = featuredIds.map((id) => catalog.find((p) => p.id === id)).filter((p): p is PublicProduct => !!p);
  return (
    <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 min-[30rem]:grid-cols-2 lg:grid-cols-4">
      {items.map((p) => {
        const { text, from } = priceLine(p);
        const sizes = p.presentations.map((s) => s.label).join(" · ");
        return (
          <li key={p.id} className="v1-card flex flex-col overflow-hidden">
            <div className="relative aspect-[4/5] overflow-hidden bg-crema-2">
              {p.image && (
                <Image src={p.image} alt={p.name} fill sizes="(min-width: 1024px) 20rem, (min-width: 480px) 45vw, 100vw" className="v1-grade object-cover" />
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
            <h3 className="text-[1.15rem] font-bold leading-snug">{p.name}</h3>
            <p className="mt-1 text-[0.95rem] text-cafe-3">{sizes}</p>
            <p className="mt-2 text-[1.15rem] font-bold tabular">
              {text}
              {from && !from.priceValidated && <span className="ml-2 align-middle text-[0.8rem] font-medium text-cafe-3">referencial</span>}
            </p>
            <div className="mt-auto pt-4">
              <BuyButton
                product={p.name}
                presentation={from?.label ?? p.presentations[0]?.label}
                priceCents={from?.priceCents ?? null}
                path="/#productos"
                className="v1-btn v1-btn-wa w-full justify-center px-3 text-[0.95rem]"
              />
            </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
