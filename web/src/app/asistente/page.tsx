import type { Metadata } from "next";
import { PageShell } from "@/components/v1/page-shell";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Asistente · Café & Cacao José Antonio" };

// Placeholder only (spec 4.5). The assistant is built by another team member.
export default function AsistentePage() {
  return (
    <PageShell title="Asistente" subtitle="Estamos aquí para ayudarte.">
      <section className="mx-auto max-w-[48rem] px-4 py-14 text-center sm:px-8">
        <p className="text-[1.15rem] text-cafe-2">
          Nuestro asistente en línea estará disponible pronto. Mientras tanto, te ayudamos a elegir por WhatsApp.
        </p>
        <a href={whatsappLink("¡Hola! Quiero que me ayuden a elegir un producto.")} target="_blank" rel="noopener" className="v1-btn v1-btn-wa mt-6">
          Escríbenos por WhatsApp
        </a>
      </section>
    </PageShell>
  );
}
