import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/v1/page-shell";
import { IconChat, IconRobot, IconWhatsApp } from "@/components/v1/icons";
import { business } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Asistente IA · Café & Cacao José Antonio", alternates: { canonical: "/asistente" } };

const helps = ["Consulta sobre nuestros productos", "Aprende sobre café y cacao", "Recibe recomendaciones"];

// Visual shell only (spec 4.5). The chat itself is built by another team member:
// the "Iniciar chat" button stays disabled until it is connected.
export default function AsistentePage() {
  return (
    <PageShell title="Asistente IA" highlight="IA" subtitle="Estamos aquí para ayudarte" image="/img/stock/granos-cacao.jpg" imagePosition="50% 40%">
      <section aria-labelledby="ayuda" className="v1-wrap v1-section">
        <div className="relative isolate overflow-hidden rounded-3xl bg-marca p-6 text-crema shadow-[0_24px_48px_-24px_rgb(46_26_13/0.6)] sm:p-10 lg:p-14">
          <IconRobot className="pointer-events-none absolute -right-6 -top-6 -z-10 h-56 w-56 text-white/[0.07] sm:h-72 sm:w-72" />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
            <div className="min-w-0">
              <h2 id="ayuda" className="v1-h2">¿En qué te ayudamos?</h2>
              <ul className="mt-7 space-y-3.5">
                {helps.map((h) => (
                  <li key={h} className="flex items-center gap-3 text-[1.125rem] font-medium">
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-wa text-[0.875rem] font-bold text-white">✓</span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled className="v1-btn v1-btn-wa cursor-not-allowed opacity-60 hover:translate-y-0" aria-describedby="chat-pronto">
                  <IconChat className="h-5 w-5" /> Iniciar chat
                </button>
                <a href={whatsappLink("¡Hola! Quiero que me ayuden a elegir un producto.")} target="_blank" rel="noopener" className="v1-btn v1-btn-dorado">
                  <IconWhatsApp className="h-5 w-5" /> Escríbenos por WhatsApp
                </a>
              </div>
              <p id="chat-pronto" className="mt-4 text-[0.9375rem] text-crema/85">
                El chat estará disponible muy pronto. Mientras tanto, te atendemos por WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="contacto-titulo" className="v1-wrap pb-[clamp(3.5rem,2.5rem+4vw,6.5rem)]">
        <div className="v1-card grid overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="min-w-0 p-6 sm:p-10">
            <h2 id="contacto-titulo" className="v1-h2">Contacto</h2>
            <p className="mt-1 text-cafe-3">Estamos cerca de ti</p>
            <ul className="mt-7 space-y-4 text-cafe-2">
              <li className="flex gap-3"><IconPin className="mt-0.5 h-5 w-5 shrink-0 text-dorado-2" /> {business.address}</li>
              <li className="flex gap-3"><IconClock className="mt-0.5 h-5 w-5 shrink-0 text-dorado-2" /> Lun–Sáb: 08:00–13:00 y 15:00–20:00</li>
              <li className="flex gap-3"><IconWhatsApp className="mt-0.5 h-5 w-5 shrink-0 text-wa" /> <span className="tnum">WhatsApp {business.phoneDisplay}</span></li>
            </ul>
            <Link href="/contacto" className="v1-btn v1-btn-cafe v1-btn-sm mt-8">Ver contacto y formulario <span aria-hidden className="arr">→</span></Link>
          </div>
          <div className="min-h-[18rem] bg-crema-2">
            <iframe title={`Mapa: ${business.address}`} src={business.mapsEmbed} loading="lazy" className="h-full min-h-[18rem] w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function IconPin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function IconClock({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
