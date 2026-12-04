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
    <PageShell
      title="Asistente IA"
      subtitle="Estamos aquí para ayudarte."
      aside={
        <span aria-hidden className="hidden h-32 w-32 place-items-center rounded-full border-2 border-dorado/60 bg-crema/10 text-dorado sm:grid lg:h-40 lg:w-40">
          <IconRobot className="h-20 w-20 lg:h-24 lg:w-24" />
        </span>
      }
    >
      <section className="mx-auto grid max-w-[72rem] gap-8 px-4 py-12 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="v1-card p-6 sm:p-8">
          <h2 className="text-[1.6rem] font-extrabold leading-tight">¿En qué te ayudamos?</h2>
          <ul className="mt-5 space-y-3">
            {helps.map((h) => (
              <li key={h} className="flex items-center gap-3 text-[1.1rem]">
                <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--wa)] text-[0.9rem] font-bold text-white">✓</span>
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" disabled className="v1-btn v1-btn-cafe cursor-not-allowed opacity-60" aria-describedby="chat-pronto">
              <IconChat className="h-5 w-5" /> Iniciar chat
            </button>
            <a href={whatsappLink("¡Hola! Quiero que me ayuden a elegir un producto.")} target="_blank" rel="noopener" className="v1-btn v1-btn-wa">
              <IconWhatsApp className="h-5 w-5" /> Escríbenos por WhatsApp
            </a>
          </div>
          <p id="chat-pronto" className="mt-3 text-[0.95rem] text-cafe-3">
            El chat estará disponible muy pronto. Mientras tanto, te atendemos por WhatsApp.
          </p>
        </div>

        <aside className="v1-card bg-crema-2 p-6 sm:p-8">
          <h2 className="text-[1.6rem] font-extrabold leading-tight">Contacto</h2>
          <p className="text-cafe-3">Estamos cerca de ti.</p>
          <dl className="mt-5 space-y-3 text-[1.05rem]">
            <div><dt className="font-bold">Dirección</dt><dd className="text-cafe-2">{business.address}</dd></div>
            <div><dt className="font-bold">Horario</dt><dd className="text-cafe-2">Lunes a sábado, 08:00–13:00 y 15:00–20:00</dd></div>
            <div><dt className="font-bold">WhatsApp</dt><dd className="text-cafe-2">{business.phoneDisplay}</dd></div>
          </dl>
          <Link href="/contacto" className="v1-btn v1-btn-linea mt-6 text-cafe">Ver mapa y formulario <span aria-hidden>→</span></Link>
        </aside>
      </section>
    </PageShell>
  );
}
