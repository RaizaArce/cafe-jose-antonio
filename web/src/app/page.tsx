import Image from "next/image";
import { Suspense } from "react";
import { BuyButton } from "@/components/v1/buy-button";
import { V1Footer } from "@/components/v1/footer";
import { V1Header } from "@/components/v1/header";
import { IconChat, IconHat, IconMountain, IconShop, IconTruck, IconWallet, IconWhatsApp } from "@/components/v1/icons";
import { business } from "@/data/site";
import { listPublicCatalog, type PublicProduct } from "@/lib/catalog";
import { formatCents } from "@/lib/money";
import { whatsappLink } from "@/lib/whatsapp";

// Home page (spec 4.1) laid out after the engineer's mock-up, with the shop's
// own photos and concrete facts instead of stock images and slogans.

const facts = [
  { Icon: IconMountain, title: "San Ignacio, Cajamarca", text: "De ahí viene nuestro café" },
  { Icon: IconHat, title: "Desde Chota, años 60", text: "Donde empezó el abuelo" },
  { Icon: IconShop, title: "Tienda en Chiclayo", text: business.address.replace("Calle ", "") },
  { Icon: IconTruck, title: "Envíos a todo el Perú", text: "Coordinados por WhatsApp" },
];

const featuredIds = ["clasico", "gourmet", "premium", "tableta-70"];

export default function Home() {
  return (
    <div className="v1 min-h-dvh">
      <p className="bg-cafe px-4 py-1.5 text-center text-[0.85rem] text-crema/85">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />

      <main>
        {/* ── Portada ─────────────────────────────────────────── */}
        <section aria-labelledby="lema" className="relative isolate overflow-hidden bg-cafe">
          <Image
            src="/img/portada-bolsas.jpg"
            alt="Estantes de la tienda José Antonio en Chiclayo con las bolsas de café Clásico, Gourmet y Premium"
            fill
            priority
            quality={85}
            sizes="100vw"
            className="-z-10 object-cover object-[58%_50%] md:object-right"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(30_15_6/0.88)_0%,rgb(30_15_6/0.7)_42%,rgb(30_15_6/0.15)_75%)]" />
          <div className="mx-auto flex min-h-[clamp(26rem,72svh,40rem)] max-w-[84rem] flex-col justify-center px-4 py-14 sm:px-8">
            <h1 id="lema" className="max-w-[14ch] font-brush leading-[1.08] text-crema" style={{ fontSize: "clamp(2.5rem, 6.2vw, 5.2rem)" }}>
              Tradición que inspira, calidad que se disfruta
            </h1>
            <p className="mt-5 max-w-[40ch] text-[1.15rem] leading-relaxed text-crema/90 sm:text-[1.3rem]">
              Café de especialidad de San Ignacio, cacao y chocolates peruanos, de una familia que empezó con el abuelo José
              Antonio.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#historia" className="v1-btn v1-btn-dorado">
                Conoce nuestra historia
                <span aria-hidden>→</span>
              </a>
              <a href="#productos" className="v1-btn v1-btn-linea text-crema">
                Ver productos
              </a>
            </div>
          </div>
        </section>

        {/* ── Datos concretos (en lugar de íconos genéricos) ─── */}
        <section aria-label="Quiénes somos en cuatro datos" className="v1-kraft border-b border-kraft">
          <ul className="mx-auto grid max-w-[84rem] grid-cols-2 lg:grid-cols-4">
            {facts.map(({ Icon, title, text }, i) => (
              <li
                key={title}
                className={`flex items-start gap-3 px-4 py-6 sm:px-8 ${i % 2 ? "border-l border-kraft" : ""} ${i > 1 ? "border-t border-kraft lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <Icon className="mt-0.5 h-9 w-9 shrink-0 text-cafe-2" />
                <span>
                  <span className="block font-bold leading-tight text-cafe">{title}</span>
                  <span className="block text-[0.95rem] leading-snug text-cafe-3">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Nuestros productos ──────────────────────────────── */}
        <section id="productos" aria-labelledby="productos-titulo" className="mx-auto max-w-[84rem] scroll-mt-24 px-4 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="v1-eyebrow">Tienda</p>
              <h2 id="productos-titulo" className="mt-2 text-[2.2rem] font-extrabold leading-tight text-dorado-2 sm:text-[2.8rem]">
                Nuestros productos
              </h2>
              <p className="mt-2 max-w-[48ch] text-[1.1rem] text-cafe-2">
                Café, cacao y chocolates. Elige, escríbenos por WhatsApp y coordinamos el pago y el envío contigo.
              </p>
            </div>
          </div>
          <Suspense fallback={<p className="py-10 text-cafe-3">Cargando productos…</p>}>
            <Featured />
          </Suspense>
        </section>

        {/* ── Historia y cultura ─────────────────────────────── */}
        <section aria-label="Historia y cultura" className="v1-kraft border-y border-kraft">
          <div className="mx-auto grid max-w-[84rem] gap-6 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-2">
            <article id="historia" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="relative aspect-[4/5] bg-[#2a2420] sm:aspect-auto sm:min-h-[22rem]">
                <Image
                  src="/img/abuelo-foto-real.jpg"
                  alt="Fotografía original en blanco y negro de José Sánchez Delgado, José Antonio, sentado frente a un muro de piedra"
                  fill
                  sizes="(min-width: 1024px) 20rem, (min-width: 640px) 45vw, 100vw"
                  className="object-cover object-[50%_35%] grayscale"
                />
                <span className="absolute bottom-2 left-2 rounded bg-crema/90 px-2 py-0.5 text-[0.8rem] font-medium text-cafe">
                  Fotografía familiar original
                </span>
              </div>
              <div className="flex flex-col p-6 sm:p-8">
                <p className="v1-eyebrow">Nuestra historia</p>
                <h2 className="mt-2 text-[1.9rem] font-extrabold leading-tight">Un legado que vive en cada taza</h2>
                <p className="mt-3 text-[1.05rem] leading-relaxed text-cafe-2">
                  José Sánchez Delgado, José Antonio, compró, produjo y vendió café en Chota, Cajamarca, en los años 60, 70 y
                  comienzos de los 80. Su rostro es el del logo; hoy su familia retoma el camino desde Chiclayo.
                </p>
                <a href="/anterior#historia" className="v1-btn v1-btn-cafe mt-auto w-fit sm:mt-6">
                  Conoce más <span aria-hidden>→</span>
                </a>
              </div>
            </article>

            <article id="cultura" className="v1-card grid scroll-mt-24 overflow-hidden sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <div className="order-2 flex flex-col p-6 sm:order-1 sm:p-8">
                <p className="v1-eyebrow">Cultura del café y cacao</p>
                <h2 className="mt-2 text-[1.9rem] font-extrabold leading-tight">Aprende a prepararlo en casa</h2>
                <p className="mt-3 text-[1.05rem] leading-relaxed text-cafe-2">
                  Métodos como V60, prensa francesa o moka, recetas con cacao y lo que de verdad dice la evidencia sobre el
                  café y la salud.
                </p>
                <a href="/anterior#preparaciones" className="v1-btn v1-btn-cafe mt-auto w-fit sm:mt-6">
                  Explorar <span aria-hidden>→</span>
                </a>
              </div>
              <div className="relative order-1 aspect-[4/3] sm:order-2 sm:aspect-auto sm:min-h-[22rem]">
                <Image
                  src="/img/metodo-v60.jpg"
                  alt="Gotero V60 sobre una taza de vidrio en la barra de la tienda"
                  fill
                  sizes="(min-width: 1024px) 20rem, (min-width: 640px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
            </article>
          </div>
        </section>

        {/* ── Asistente (lo integra otro integrante del equipo) ── */}
        <section id="asistente" aria-labelledby="asistente-titulo" className="mx-auto max-w-[84rem] scroll-mt-24 px-4 py-14 sm:px-8">
          <div className="v1-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <IconChat className="h-12 w-12 shrink-0 text-cafe-2" />
            <div>
              <h2 id="asistente-titulo" className="text-[1.6rem] font-extrabold leading-tight">¿No sabes cuál elegir?</h2>
              <p className="mt-1 text-[1.05rem] text-cafe-2">
                Pregúntanos por sabores, moliendas o cómo prepararlo. Pronto también con nuestro asistente en línea.
              </p>
            </div>
            <a
              href={whatsappLink("¡Hola! Quiero que me ayuden a elegir un café.")}
              target="_blank"
              rel="noopener"
              className="v1-btn v1-btn-wa sm:ml-auto"
            >
              <IconWhatsApp className="h-5 w-5" />
              Escríbenos
            </a>
          </div>
        </section>

        {/* ── Cómo compras ─────────────────────────────────────── */}
        <section aria-label="Cómo compras" className="border-t border-kraft">
          <ul className="mx-auto grid max-w-[84rem] gap-6 px-4 py-10 sm:grid-cols-3 sm:px-8">
            {[
              { Icon: IconWhatsApp, t: "Pides por WhatsApp", d: "Te respondemos con el total y los datos." },
              { Icon: IconWallet, t: "Pagas con Yape o transferencia", d: "Verificamos tu pago y lo confirmamos." },
              { Icon: IconTruck, t: "Recibes en todo el Perú", d: "El costo de envío lo coordinamos contigo." },
            ].map(({ Icon, t, d }) => (
              <li key={t} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-8 w-8 shrink-0 text-cafe-2" />
                <span>
                  <span className="block font-bold">{t}</span>
                  <span className="block text-[0.95rem] text-cafe-3">{d}</span>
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
    <ul className="mt-8 grid grid-cols-1 gap-5 min-[30rem]:grid-cols-2 lg:grid-cols-4">
      {items.map((p) => {
        const { text, from } = priceLine(p);
        const sizes = p.presentations.map((s) => s.label).join(" · ");
        return (
          <li key={p.id} className="v1-card flex flex-col overflow-hidden">
            <div className="relative aspect-[4/5] bg-crema-2">
              {p.image && (
                <Image src={p.image} alt={p.name} fill quality={85} sizes="(min-width: 1024px) 18rem, (min-width: 480px) 45vw, 100vw" className="object-contain p-4" />
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="v1-eyebrow">{p.code}</p>
              <h3 className="mt-1 text-[1.15rem] font-bold leading-snug">{p.name}</h3>
              <p className="mt-1 text-[0.95rem] text-cafe-3">{sizes}</p>
              <p className="mt-3 text-[1.25rem] font-extrabold tabular">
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
