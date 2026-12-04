import type { Metadata } from "next";
import { ContactForm } from "@/components/v1/contact-form";
import { PageShell } from "@/components/v1/page-shell";
import { business, dayNames, openingHours } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contacto · Café & Cacao José Antonio",
  description: `Visítanos en ${business.address} o escríbenos por WhatsApp.`,
};

// Spec 4.6: shop details, map and a contact form stored for the admin panel.
export default function ContactoPage() {
  const days = [1, 2, 3, 4, 5, 6, 7];
  return (
    <PageShell title="Contacto" subtitle="Estamos cerca de ti.">
      <section className="mx-auto grid max-w-[84rem] gap-10 px-4 py-12 sm:px-8 sm:py-16 md:grid-cols-2">
        <div>
          <h2 className="text-[1.6rem] font-extrabold">Tienda</h2>
          <p className="mt-2 text-[1.1rem] text-cafe-2">{business.address}</p>
          <a href={business.mapsUrl} target="_blank" rel="noopener" className="mt-1 inline-block font-bold text-cafe underline">Cómo llegar</a>

          <h2 className="mt-8 text-[1.6rem] font-extrabold">Horario</h2>
          <dl className="mt-2 grid max-w-[24rem] grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[1.02rem]">
            {days.map((d) => (
              <div key={d} className="contents">
                <dt className="font-medium">{dayNames[d]}</dt>
                <dd className="tabular text-cafe-2">{openingHours[d].length ? openingHours[d].map(([a, b]) => `${a}–${b}`).join(" y ") : "Cerrado"}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-8 text-[1.6rem] font-extrabold">Escríbenos</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <a href={whatsappLink("¡Hola! Quiero hacer una consulta.")} target="_blank" rel="noopener" className="v1-btn v1-btn-wa">
              WhatsApp {business.phoneDisplay}
            </a>
            <a href={business.instagram} target="_blank" rel="noopener" className="v1-btn v1-btn-linea text-cafe">Instagram</a>
            <a href={business.facebook} target="_blank" rel="noopener" className="v1-btn v1-btn-linea text-cafe">Facebook</a>
          </div>
        </div>
        <div>
          <h2 className="text-[1.6rem] font-extrabold">Déjanos un mensaje</h2>
          <div className="relative mt-4">
            <ContactForm />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[84rem] px-4 pb-14 sm:px-8">
        <div className="v1-card h-[22rem] overflow-hidden">
          <iframe title={`Mapa: ${business.address}`} src={business.mapsEmbed} loading="lazy" className="h-full w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </PageShell>
  );
}
