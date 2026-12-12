import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { chatConfigured, MAX_MESSAGE } from "@/app/api/chat/assistant";
import { Chat } from "@/components/v1/chat";
import { IconWhatsApp } from "@/components/v1/icons";
import { PageShell } from "@/components/v1/page-shell";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Asistente IA · Café & Cacao José Antonio", alternates: { canonical: "/asistente" } };

const helps = ["Consulta sobre nuestros productos", "Aprende sobre café y cacao", "Recibe recomendaciones"];

// Spec 4.5. The answers come from n8n: see docs/asistente-web.md.
export default function AsistentePage() {
  return (
    <PageShell title="Asistente IA" highlight="IA" subtitle="Estamos aquí para ayudarte" image="/img/stock/granos-cacao.jpg" imagePosition="50% 40%">
      <section aria-labelledby="ayuda" className="v1-wrap v1-section">
        <div className="relative isolate overflow-hidden rounded-3xl bg-marca p-5 text-crema shadow-[0_24px_48px_-24px_rgb(46_26_13/0.6)] sm:p-10 lg:p-14">
          <div className="grid gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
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
              <a href={whatsappLink("¡Hola! Quiero que me ayuden a elegir un producto.")} target="_blank" rel="noopener" className="v1-btn v1-btn-dorado mt-8">
                <IconWhatsApp className="h-5 w-5" /> Escríbenos por WhatsApp
              </a>
            </div>
            <Suspense fallback={<div aria-hidden className="h-[32rem] max-h-[80dvh] rounded-2xl bg-white/10" />}>
              <ChatOrSoon />
            </Suspense>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

// Read on every visit, not at build time: connecting n8n needs no new build.
async function ChatOrSoon() {
  await connection();
  if (chatConfigured()) return <Chat whatsapp={whatsappLink("¡Hola! Tengo una consulta.")} maxLength={MAX_MESSAGE} />;
  return <p className="rounded-2xl bg-white/10 p-6 text-[1.0625rem] leading-relaxed text-crema/90">El chat estará disponible muy pronto. Mientras tanto, te atendemos por WhatsApp.</p>;
}
