import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/v1/page-shell";
import { IconChat, IconWhatsApp } from "@/components/v1/icons";
import { business } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Asistente IA · Café & Cacao José Antonio", alternates: { canonical: "/asistente" } };

const helps = ["Consulta sobre nuestros productos", "Aprende sobre café y cacao", "Recibe recomendaciones"];

// Visual shell only (spec 4.5). The chat itself is built by another team member:
// the "Iniciar chat" button stays disabled until it is connected.
export default function AsistentePage() {
  return (
    <PageShell title="Asistente IA" eyebrow="Atención" subtitle="Estamos aquí para ayudarte a elegir.">
      <section aria-labelledby="ayuda" className="bg-marca text-crema">
        <div className="v1-wrap v1-section grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div className="min-w-0">
            <h2 id="ayuda" className="v1-h2">¿En qué te ayudamos?</h2>
            <ul className="mt-8 space-y-4">
              {helps.map((h) => (
                <li key={h} className="flex items-baseline gap-3 text-[1.125rem]">
                  <span aria-hidden className="shrink-0 text-dorado">✓</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 lg:self-end">
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled className="v1-btn cursor-not-allowed border-crema/50 text-crema/80" aria-describedby="chat-pronto">
                <IconChat className="h-5 w-5" /> Iniciar chat
              </button>
              <a href={whatsappLink("¡Hola! Quiero que me ayuden a elegir un producto.")} target="_blank" rel="noopener" className="v1-btn v1-btn-wa">
                <IconWhatsApp className="h-5 w-5" /> Escríbenos por WhatsApp
              </a>
            </div>
            <p id="chat-pronto" className="mt-4 text-[0.9375rem] text-crema/75">
              El chat estará disponible muy pronto. Mientras tanto, te atendemos por WhatsApp.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="contacto-titulo" className="v1-wrap v1-section">
        <h2 id="contacto-titulo" className="v1-h2">Contacto</h2>
        <dl className="mt-10 grid gap-8 border-t border-kraft pt-8 sm:grid-cols-3">
          <div><dt className="v1-eyebrow">Dirección</dt><dd className="mt-2 text-cafe-2">{business.address}</dd></div>
          <div><dt className="v1-eyebrow">Horario</dt><dd className="mt-2 text-cafe-2">Lunes a sábado, 08:00–13:00 y 15:00–20:00</dd></div>
          <div><dt className="v1-eyebrow">WhatsApp</dt><dd className="tnum mt-2 text-cafe-2">{business.phoneDisplay}</dd></div>
        </dl>
        <Link href="/contacto" className="v1-link mt-10">Ver mapa y formulario <span aria-hidden>→</span></Link>
      </section>
    </PageShell>
  );
}
