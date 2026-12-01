import Image from "next/image";
import { AskBaristaLink } from "@/components/ask-barista";
import { CacaoPicker } from "@/components/cacao-row";
import { CoffeeRow } from "@/components/coffee-row";
import { Hero } from "@/components/hero";
import { HoursTable } from "@/components/hours-table";
import { OpenStatus } from "@/components/open-status";
import { PenArrow, PenCircle, PenUnderline } from "@/components/pen";
import { Recipes } from "@/components/recipes";
import { SiteHeader } from "@/components/site-header";
import { StoryVideo } from "@/components/story-video";
import { TickScale } from "@/components/tick-scale";
import { alPaso, business, coffees, formatPEN, minitabletas } from "@/data/site";

export default function Home() {
  return (
    <>
      <p className="bg-night px-4 py-1.5 text-center text-[0.85rem] text-paper/90">
        Prototipo<span className="hidden sm:inline"> para presentación</span> · precios y perfiles de taza de ejemplo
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
          <div className="grid lg:grid-cols-[minmax(0,22rem)_1fr]">
          <div className="rule-b p-4 sm:p-6 lg:border-r lg:border-b-0 lg:border-ink/75">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[20rem] overflow-hidden border border-ink/75">
              <Image src="/img/minitabletas-cacao.jpg" alt="Minitabletas de cacao José Antonio de almendra, pistacho, pecana y arándano en el local de Torres Paz 792" fill quality={85} sizes="(min-width: 1024px) 20rem, 80vw" className="object-cover" />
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
              {formatPEN(minitabletas.price)} <span className="font-normal text-ink-soft">cada una · elige tu sabor</span>
            </p>
            <div className="mt-4">
              <CacaoPicker />
            </div>
          </div>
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

      <footer className="bg-night-deep text-paper">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-4 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className="font-display text-[0.75rem] font-bold tracking-[0.2em]">CAFÉ &amp; CACAO</p>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-[2.4rem] font-bold text-orange">JOSÉ</span>
              <span className="font-script text-[2.2rem] font-bold">Antonio</span>
            </p>
            <p className="mt-2 font-script text-[1.5rem] text-yellow">{business.slogan}</p>
          </div>
          <div className="text-paper/85">
            <h2 className="font-display text-[0.95rem] uppercase tracking-[0.16em] text-paper">Contacto</h2>
            <p className="mt-3">{business.address}</p>
            <p>
              WhatsApp{" "}
              <a href={`https://wa.me/${business.whatsapp}`} className="text-paper underline">
                {business.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="text-paper/85">
            <h2 className="font-display text-[0.95rem] uppercase tracking-[0.16em] text-paper">Síguenos</h2>
            <ul className="mt-3 space-y-1">
              <li>
                <a href={business.instagram} target="_blank" rel="noopener" className="text-paper underline">
                  Instagram
                </a>
              </li>
              <li>
                <a href={business.facebook} target="_blank" rel="noopener" className="text-paper underline">
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="border-t border-paper/15 px-4 py-4 text-center text-[0.85rem] text-paper/65">
          © {2026} Café &amp; Cacao José Antonio · Chiclayo, Perú
        </p>
      </footer>
    </>
  );
}
