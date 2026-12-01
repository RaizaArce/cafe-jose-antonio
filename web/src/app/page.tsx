import Image from "next/image";
import Link from "next/link";
import { AskBaristaLink } from "@/components/ask-barista";
import { CacaoFlavorProvider, CacaoPhoto } from "@/components/cacao-flavor";
import { CacaoPicker } from "@/components/cacao-row";
import { CoffeeRow } from "@/components/coffee-row";
import { Hero } from "@/components/hero";
import { HouseShowcase } from "@/components/house-showcase";
import { LiveFromPrice, LivePrice } from "@/components/live-catalog";
import { HoursTable } from "@/components/hours-table";
import { OpenStatus } from "@/components/open-status";
import { PenArrow, PenCircle, PenUnderline } from "@/components/pen";
import { Recipes } from "@/components/recipes";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoryVideo } from "@/components/story-video";
import { TickScale } from "@/components/tick-scale";
import { alPaso, business, carta, coffees, formatPEN, minitabletas, regalos } from "@/data/site";

export default function Home() {
  return (
    <>
      <p className="bg-night px-4 py-1.5 text-center text-[0.85rem] text-paper/90">
        Prototipo<span className="hidden sm:inline"> para presentación</span> · precios del catálogo · perfiles de taza de ejemplo
      </p>
      <SiteHeader />
      <Hero />

      <main className="mx-auto max-w-[90rem] px-3 pb-16 sm:px-8">
        {/* ── Ficha de cata ─────────────────────────────── */}
        <section id="cafe" aria-labelledby="ficha-titulo" className="sheet mt-8 sm:mt-12">
          <div className="rule-b flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:px-6 sm:py-4">
            <span className="relative block h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-yellow sm:h-[4.5rem] sm:w-[4.5rem] lg:h-[5.25rem] lg:w-[5.25rem]">
              <Image src="/img/logo-abuelo.svg" alt="Sello: ilustración del abuelo José Antonio" fill unoptimized className="object-cover" />
            </span>
            <div className="leading-none">
              <span className="block font-display text-[0.75rem] font-bold tracking-[0.22em]">CAFÉ &amp; CACAO</span>
              <span className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-[2.25rem] font-bold leading-[0.85] text-roast sm:text-[2.75rem]">JOSÉ</span>
                <span className="font-script text-[2rem] font-bold leading-[0.85] sm:text-[2.4rem]">Antonio</span>
              </span>
            </div>
            <div className="flex flex-col gap-1.5 sm:ml-auto sm:items-end">
              <h2 id="ficha-titulo" className="font-display text-[0.95rem] font-medium uppercase tracking-[0.18em] text-balance text-ink">
                Ficha de cata<span className="hidden sm:inline"> · Chiclayo · Torres Paz 792</span>
              </h2>
              <OpenStatus />
            </div>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,26rem)_1fr]">
            <div className="rule-b flex flex-col px-4 pt-4 pb-5 sm:px-6 lg:border-r lg:border-b-0 lg:border-ink/75 lg:pb-6">
              <span className="field-label">Puntaje de cata</span>
              <div className="mt-8 flex items-end gap-6 pl-3 lg:mt-10 lg:block lg:pl-0">
                <div className="relative w-fit shrink-0">
                  <p
                    className="relative font-display font-bold leading-[0.82] tracking-[-0.03em] text-roast"
                    style={{ fontSize: "clamp(6.25rem, 22vw, 15.5rem)" }}
                  >
                    85
                    <span className="sr-only"> puntos</span>
                  </p>
                  <PenCircle drawn className="top-[-24%] left-[-12%] h-[146%] w-[124%]" />
                  <p className="absolute top-[-6%] left-[calc(100%+1.25rem)] hidden w-[6.75rem] lg:block">
                    <PenArrow className="-ml-6 h-8 w-16" />
                    <span className="block font-script text-[1.25rem] leading-tight text-caramel-ink">
                      desde 80 ya es café de especialidad
                    </span>
                  </p>
                </div>
                <p className="pb-1 font-display text-[1.2rem] font-bold uppercase leading-tight tracking-[0.04em] text-ink sm:text-[1.35rem] lg:mt-9 lg:pb-0">
                  Jaén, Cajamarca <span className="lg:inline">· orgánico</span>
                </p>
              </div>
              <p className="mt-3 max-w-[34ch] text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.12rem]">
                El café que empezó con el abuelo José Antonio y que hoy tuesta su nieto en Chiclayo.{" "}
                <span className="font-script text-[1.4rem] leading-none text-caramel-ink">
                  Donde cada taza cuenta una historia.
                </span>
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 lg:mt-auto lg:pt-8">
                <AskBaristaLink
                  message="¡Hola! Quiero saber cuánto cuesta el envío a mi ciudad."
                  className="font-display text-[0.98rem] uppercase tracking-[0.1em] text-ink underline decoration-ink/40 underline-offset-[0.3em] hover:decoration-ink"
                >
                  Envíos a todo el Perú
                </AskBaristaLink>
                <a
                  href="#visitanos"
                  className="font-display text-[0.98rem] uppercase tracking-[0.1em] text-ink underline decoration-ink/40 underline-offset-[0.3em] hover:decoration-ink"
                >
                  Café al paso en tienda
                </a>
              </div>
            </div>

            <div className="px-4 sm:px-6">
              <ul aria-label="Cafés disponibles" className="@container">
                {coffees.map((c) => (
                  <CoffeeRow key={c.id} coffee={c} />
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-5">
                <p className="font-script text-[1.8rem] leading-none text-ink">¿No sabes cuál elegir?</p>
                <AskBaristaLink className="inline-flex min-h-11 items-center border-2 border-caramel-ink px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-caramel-ink no-underline hover:bg-caramel-ink hover:text-paper" />
              </div>
            </div>
          </div>

          {/* Perfil en taza: the sheet's scales */}
          <div className="rule-t px-4 py-6 sm:px-6">
            <h2 className="font-display text-[1.6rem] font-bold leading-none">Perfil en taza</h2>
            <div className="@container mt-5"><div className="grid gap-x-10 gap-y-6 @[38rem]:grid-cols-2 @[70rem]:grid-cols-4">
              {coffees.map((c) => (
                <div key={c.id}>
                  <p className="flex items-center gap-2 font-display text-[1.05rem] font-bold uppercase tracking-[0.06em]">
                    <span aria-hidden className="inline-block h-3.5 w-3.5 border border-ink" style={{ background: c.swatch }} />
                    {c.name}
                  </p>
                  <p className="mt-1 text-[0.98rem] text-ink-soft">{c.notes}</p>
                  <dl className="mt-3 space-y-2">
                    {c.profile.map((p) => (
                      <div key={p.label} className="grid grid-cols-[4.5rem_1fr_1.5rem] items-center gap-3">
                        <dt className="field-label">{p.label}</dt>
                        <dd>
                          <TickScale value={p.value} label={p.label} />
                        </dd>
                        <dd aria-hidden className="tabular font-script text-[1.25rem] leading-none text-caramel-ink">
                          {p.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            </div>
          </div>
        </section>

        {/* ── Historia ──────────────────────────────────── */}
        <section id="historia" aria-labelledby="historia-titulo" className="sheet mt-10 grid sm:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* On lg the video column takes the text column's height, never its own. */}
          <div className="rule-b relative bg-black px-5 py-8 sm:px-8 sm:py-10 lg:border-r lg:border-b-0 lg:border-ink/75 lg:p-0">
            <figure className="flex w-full flex-col items-center lg:absolute lg:inset-0 lg:px-8 lg:py-8">
              <figcaption className="mb-3 font-display text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-paper/75">
                Legado de café y cacao · la familia de José Antonio
              </figcaption>
              <StoryVideo className="w-full lg:min-h-0 lg:flex-1" />
            </figure>
          </div>

          <div className="px-4 py-8 sm:px-8 sm:py-10">
            <h2 id="historia-titulo" className="font-display text-[2.6rem] font-bold leading-[0.95] sm:text-[3.6rem]">
              Del abuelo <span className="font-script font-bold text-caramel-ink">al nieto</span>
            </h2>
            <div className="mt-5 max-w-[60ch] space-y-4 text-[1.12rem] leading-relaxed text-ink-soft">
              <p>
                Todo empezó con el abuelo José Antonio y su vida en el café. Su rostro es el que ves en cada bolsa: no es un
                personaje inventado, es él.
              </p>
              <p>
                Hoy su nieto retoma ese camino. Trabajamos de la mano con caficultores de Jaén y la sierra de Cajamarca, y
                traemos su café a Chiclayo para que llegue a tu taza con el mismo cariño.
              </p>
            </div>

            <dl className="mt-8 border-t border-ink/75">
              {[
                ["Origen", "Jaén, Cajamarca"],
                ["Certificación", "Café orgánico"],
                ["Puntaje de cata", "85 puntos"],
                ["Tienda", "Torres Paz 792, Chiclayo"],
                ["Envíos", "A todo el Perú"],
              ].map(([k, v]) => (
                <div key={k} className="rule-b grid grid-cols-[9.5rem_1fr] items-baseline gap-4 py-3 sm:grid-cols-[12rem_1fr]">
                  <dt className="field-label">{k}</dt>
                  <dd className="font-display text-[1.2rem] font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Cacao ─────────────────────────────────────── */}
        <section id="cacao" aria-labelledby="cacao-titulo" className="sheet mt-10 sm:mt-14">
          <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
            <span className="field-label">Ficha de cacao</span>
            <span className="font-display text-[0.95rem] font-medium uppercase tracking-[0.14em]">Minitabletas · 70 % · orgánico</span>
          </div>
          <CacaoFlavorProvider>
          <div className="grid lg:grid-cols-[minmax(0,26rem)_1fr]">
          {/* The client's flavour card, shown whole at its own 4:5 proportion: no crop, no inner frame. */}
          <div className="rule-b lg:border-r lg:border-b-0 lg:border-ink/75">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[30rem] overflow-hidden lg:max-w-none">
              <CacaoPhoto />
            </div>
          </div>
          <div className="px-4 py-6 sm:px-8 sm:py-8">
            <h2 id="cacao-titulo" className="font-display text-[2.6rem] font-bold leading-[0.95] sm:text-[3.6rem]">
              Cacao <span className="relative inline-block">70 %<PenUnderline className="-bottom-2 left-0 h-3 w-full" /></span>
            </h2>
            <p className="mt-5 max-w-[52ch] text-[1.12rem] leading-relaxed text-ink-soft">
              {minitabletas.title}, {minitabletas.detail}. Para el antojo de media tarde, para regalar o para un chocolate
              caliente de verdad.
            </p>
            <p className="mt-6 font-display text-[1.25rem] font-bold">
              <LivePrice id={minitabletas.flavors[0].id} fallback={minitabletas.price} /> <span className="font-normal text-ink-soft">cada una · elige tu sabor</span>
            </p>
            <div className="mt-4">
              <CacaoPicker />
            </div>
          </div>
          </div>
          </CacaoFlavorProvider>
        </section>

        {/* ── Carta ─────────────────────────────────────── */}
        <section id="carta" aria-labelledby="carta-titulo" className="sheet mt-10 sm:mt-14">
          <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
            <span className="field-label">Carta de la casa</span>
            <span className="font-display text-[0.95rem] font-medium uppercase tracking-[0.14em]">Precios en tienda · Torres Paz 792</span>
          </div>
          <div className="px-4 pt-6 sm:px-8 sm:pt-8">
            <h2 id="carta-titulo" className="font-display text-[2.6rem] font-bold leading-[0.95] sm:text-[3.6rem]">
              Para tomar <span className="font-script font-bold text-caramel-ink">aquí</span>
            </h2>
          </div>
          <div className="mt-6 border-y border-ink/75">
            <HouseShowcase />
          </div>
          <div className="@container px-4 pb-6 sm:px-8 sm:pb-8">
            <div className="mt-6 grid gap-x-10 gap-y-8 @[40rem]:grid-cols-2 @[78rem]:grid-cols-4">
              {carta.map((group) => (
                <div key={group.id}>
                  <h3 className="border-b-2 border-ink pb-2 font-display text-[1.15rem] font-bold uppercase tracking-[0.06em]">
                    {group.title}
                  </h3>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item.name} className="rule-b flex items-baseline justify-between gap-4 py-2.5">
                        <span>
                          <span className="block text-[1.05rem] leading-snug">{item.name}</span>
                          {item.detail && <span className="block text-[0.92rem] leading-snug text-ink-soft">{item.detail}</span>}
                        </span>
                        <span className="tabular shrink-0 font-display text-[1.15rem] font-bold">{formatPEN(item.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Regalos ───────────────────────────────────── */}
        <section id="regalos" aria-labelledby="regalos-titulo" className="sheet mt-10 sm:mt-14">
          <div className="rule-b flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
            <span className="field-label">Boxes de regalo</span>
            <span className="font-display text-[0.95rem] font-medium uppercase tracking-[0.14em]">Envíos a todo el Perú</span>
          </div>
          {/* Teaser only: the full shelf lives on /regalos. */}
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
            <div className="flex flex-col justify-center px-4 py-8 sm:px-8 sm:py-10 lg:border-r lg:border-ink/75">
              <h2 id="regalos-titulo" className="font-display text-[2.6rem] font-bold leading-[0.95] sm:text-[3.6rem]">
                Para <span className="font-script font-bold text-caramel-ink">regalar</span>
              </h2>
              <p className="mt-4 max-w-[40ch] text-[1.1rem] leading-relaxed text-ink-soft">
                Siete boxes armados con nuestro café de especialidad, desde la Box Catedral Chiclayo hasta el Coffee
                Energy. Listos para entregar o enviar a cualquier ciudad del Perú.
              </p>
              <p className="mt-4 font-display text-[1.15rem] font-bold">
                Desde <LiveFromPrice items={regalos} />
              </p>
              <Link
                href="/regalos"
                className="mt-6 inline-flex min-h-12 w-fit items-center gap-3 border-2 border-ink bg-ink px-6 font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast"
              >
                Ver todos los regalos
                <svg aria-hidden viewBox="0 0 28 14" className="h-3.5 w-7">
                  <path d="M1 7.5 C9 6.6 17 7.4 26 7 M20 2 C22 4 24 5.6 26 7 C24 8.4 22 10 20 12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
                </svg>
              </Link>
            </div>
            <Link href="/regalos" aria-label="Ver todos los regalos" className="grid grid-cols-3 border-t border-ink/75 lg:border-t-0">
              {regalos.slice(0, 3).map((g, i) => (
                <span key={g.id} className={`group relative aspect-[3/4] overflow-hidden lg:aspect-auto lg:min-h-[24rem] ${i < 2 ? "border-r border-ink/75" : ""}`}>
                  {g.image && (
                    <Image src={g.image} alt="" fill quality={86} sizes="(min-width: 1024px) 18rem, 33vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
                  )}
                </span>
              ))}
            </Link>
          </div>
        </section>
      </main>

      {/* ── Preparaciones ──────────────────────────────── */}
      <section id="preparaciones" aria-labelledby="prep-titulo" className="bg-night text-paper">
        <div className="mx-auto max-w-[90rem] px-3 py-14 sm:px-8 sm:py-20">
          <div className="border-2 border-paper/30">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-paper/30 px-4 py-3 sm:px-6">
            <span className="font-display text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-paper/75">Ficha de preparación</span>
            <span className="font-display text-[0.95rem] font-medium uppercase tracking-[0.14em] text-paper/90">6 métodos · para casa</span>
          </div>
          <div className="px-4 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="prep-titulo" className="max-w-[16ch] font-display text-[2.6rem] font-bold leading-[0.95] sm:text-[3.8rem]">
              Así se prepara <span className="font-script text-yellow">en casa</span>
            </h2>
            <AskBaristaLink
              message="¡Hola! Tengo una duda sobre cómo preparar mi café."
              className="inline-flex min-h-11 items-center border-2 border-yellow px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-yellow no-underline hover:bg-yellow hover:text-night"
            >
              Pregúntale al barista
            </AskBaristaLink>
          </div>
          <div className="mt-10">
            <Recipes />
          </div>
          </div>
          </div>
        </div>
      </section>

      {/* ── Visítanos ──────────────────────────────────── */}
      <section id="visitanos" aria-labelledby="visita-titulo" className="mx-auto max-w-[90rem] px-3 py-14 sm:px-8 sm:py-20">
        <div className="sheet grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative min-h-[22rem] border-b-2 border-ink lg:border-r-2 lg:border-b-0">
            <Image
              src="/img/local-clientes.jpg"
              alt="Clientas en una mesa del local, junto al mural de granos de café pintado en la pared"
              fill
              quality={85}
              sizes="(min-width: 1024px) 45rem, 100vw"
              className="object-cover object-[50%_40%]"
            />
          </div>
          <div className="px-4 py-8 sm:px-8 sm:py-10">
            <h2 id="visita-titulo" className="font-display text-[2.6rem] font-bold leading-[0.95] sm:text-[3.6rem]">
              Ven a la casa de <span className="whitespace-nowrap font-script text-caramel-ink">José Antonio</span>
            </h2>
            <p className="mt-4 max-w-[52ch] text-[1.12rem] leading-relaxed text-ink-soft">
              Un espacio para conversar con calma, con café recién preparado, empanadas y brownies. Café al paso desde{" "}
              <strong className="text-ink">{formatPEN(alPaso.from)}</strong>.
            </p>

            <div className="mt-6">
              <OpenStatus />
            </div>

            <div className="@container mt-6"><div className="grid gap-8 @[34rem]:grid-cols-2">
              <div>
                <h3 className="font-display text-[1.2rem] font-bold uppercase tracking-[0.06em]">Horario</h3>
                <div className="mt-2">
                  <HoursTable />
                </div>
              </div>
              <div>
                <h3 className="font-display text-[1.2rem] font-bold uppercase tracking-[0.06em]">Dirección</h3>
                <p className="mt-2 text-[1.08rem]">{business.address}</p>
                <p className="text-ink-soft">{business.region}, Perú</p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={business.mapsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center justify-center border-2 border-ink bg-ink px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast"
                  >
                    Cómo llegar
                  </a>
                  <a
                    href={`https://wa.me/${business.whatsapp}`}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center justify-center border-2 border-ink px-4 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-ink no-underline hover:bg-paper-deep"
                  >
                    WhatsApp {business.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>

        <div className="mt-6 border-2 border-ink">
          <iframe
            title="Mapa: Café & Cacao José Antonio en Torres Paz 792, Chiclayo"
            src={business.mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[18rem] w-full grayscale-[35%] sepia-[20%] sm:h-[22rem]"
          />
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
