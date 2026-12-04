import Image from "next/image";
import { AskBaristaLink } from "@/components/ask-barista";

// Opening cover: the dark espresso sheet the brand uses on its posts, with
// the grandfather's portrait. On sm+ it is exactly one screen tall at any
// window size or zoom; type and portrait scale with both width and height.
export function Hero() {
  return (
    <section
      aria-labelledby="hero-titulo"
      className="relative overflow-hidden bg-night text-paper sm:min-h-[min(calc(100svh-6.4rem),calc(40vw+14rem))]"
    >
      <div className="mx-auto grid max-w-[90rem] grid-rows-[1fr_auto] px-4 sm:min-h-[min(calc(100svh-6.4rem),calc(40vw+14rem))] sm:px-8">
        <div className="grid items-center gap-8 pt-12 pb-8 sm:py-[clamp(1.5rem,4svh,3.5rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div className="hero-rise">
            <p className="font-script leading-none text-yellow" style={{ fontSize: "clamp(1.6rem, min(2.4vw, 4.2svh), 2.4rem)" }}>
              Desde San Ignacio, con el cariño del abuelo
            </p>
            <h1
              id="hero-titulo"
              className="mt-[clamp(1rem,2.4svh,1.75rem)] font-display font-bold uppercase leading-[0.9] tracking-[-0.01em] text-paper"
              style={{ fontSize: "clamp(3rem, min(9vw, 13.5svh), 8.5rem)" }}
            >
              Café de
              <br />
              <span className="text-orange">especialidad</span>
            </h1>
            <p
              className="mt-[clamp(0.75rem,2svh,1.25rem)] font-script leading-tight text-paper"
              style={{ fontSize: "clamp(1.8rem, min(2.6vw, 4.6svh), 2.6rem)" }}
            >
              tradición que inspira, calidad que se disfruta
            </p>
            <p className="mt-[clamp(0.75rem,2.4svh,1.5rem)] max-w-[46ch] sm:[@media(max-height:720px)]:hidden text-[1.1rem] leading-relaxed text-paper/80 sm:text-[clamp(1.05rem,2.1svh,1.2rem)]">
              Café de especialidad de San Ignacio, Cajamarca, cacao y chocolates peruanos, de la mano de una familia que
              empezó con el abuelo José Antonio. Visítanos en Chiclayo o compra por WhatsApp desde cualquier parte del Perú.
            </p>
            <div className="mt-[clamp(1.25rem,3.4svh,2rem)] flex flex-wrap gap-3">
              <a
                href="#cafe"
                className="inline-flex min-h-12 items-center border-2 border-yellow bg-yellow px-6 font-display text-[1rem] font-bold uppercase tracking-[0.12em] text-night no-underline hover:border-orange hover:bg-orange"
              >
                Ver nuestros cafés
              </a>
              <AskBaristaLink
                message="¡Hola! Quiero hacer un pedido de café."
                className="inline-flex min-h-12 items-center border-2 border-paper/70 px-6 font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:border-paper hover:bg-paper hover:text-night"
              >
                Comprar por WhatsApp
              </AskBaristaLink>
            </div>
          </div>

          {/* Portrait: sized by the screen's height too, so it never pushes the strip off-screen. */}
          <div
            className="hero-rise relative order-first w-[11rem] [animation-delay:120ms] sm:w-[min(15rem,30svh)] lg:order-none lg:mx-auto lg:w-[min(100%,26rem,42svh)]"
          >
            <Steam className="absolute -top-[15%] left-1/2 h-[16%] w-[34%] -translate-x-1/2" />
            <div className="relative aspect-square w-full border-[3px] border-paper bg-yellow">
              <Image
                src="/img/logo-abuelo.svg"
                alt="Ilustración del abuelo José Antonio con sombrero, el logo de la casa"
                fill
                priority
                unoptimized
                className="object-cover"
              />
            </div>
            <p className="mt-3 hidden items-center justify-end gap-2 font-script text-[1.5rem] leading-none text-yellow lg:flex">
              <svg aria-hidden viewBox="0 0 90 40" className="h-7 w-14">
                <path
                  d="M86 30 C66 34 34 30 10 12 M10 12 L22 13 M10 12 L13 23"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              </svg>
              José Antonio, el abuelo
            </p>
          </div>
        </div>

        <div className="hero-rise border-t border-paper/25 [animation-delay:240ms]">
          <dl className="grid grid-cols-3 divide-x divide-paper/25">
            {[
              ["San Ignacio", "café de Cajamarca"],
              ["70 %", "chocolate de cacao"],
              ["Chiclayo", "Torres Paz 792"],
            ].map(([v, k]) => (
              <div key={k} className="flex flex-col-reverse px-3 py-3 first:pl-0 sm:px-6 sm:py-[clamp(0.6rem,1.8svh,1.25rem)]">
                <dt className="mt-1.5 font-display text-[0.72rem] uppercase tracking-[0.14em] text-paper/70 sm:text-[0.82rem]">
                  {k}
                </dt>
                <dd className="font-display text-[1.5rem] font-bold leading-none text-paper sm:text-[clamp(1.5rem,3.6svh,2.2rem)]">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <a
            href="#cafe"
            className="flex items-center justify-center gap-2 pb-[clamp(0.5rem,1.6svh,1.25rem)] font-script text-[1.35rem] text-paper/80 no-underline hover:text-paper"
          >
            Baja para ver nuestros cafés
            <svg aria-hidden viewBox="0 0 24 28" className="hero-nudge h-6 w-5">
              <path
                d="M12 3 C11.6 10 12.4 16 12 24 M5 17 C8 19.5 10 21.5 12 24 C14 21.5 16 19.5 19 17"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}

// Three pen-drawn wisps of steam rising over the grandfather's portrait.
function Steam({ className = "" }: { className?: string }) {
  const wisps = [
    "M30 118 C18 96 42 84 30 62 C20 44 38 30 32 8",
    "M60 120 C48 98 72 86 60 64 C50 46 68 32 62 10",
    "M90 118 C78 96 102 84 90 62 C80 44 98 30 92 8",
  ];
  return (
    <svg aria-hidden viewBox="0 0 120 124" className={`pointer-events-none ${className}`}>
      {wisps.map((d, i) => (
        <path
          key={d}
          d={d}
          className="steam"
          style={{ animationDelay: `${i * 0.7}s` }}
          fill="none"
          stroke="var(--paper)"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
