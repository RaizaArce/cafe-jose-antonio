import type { Metadata } from "next";
import { ContactForm } from "@/components/v1/contact-form";
import { PageShell } from "@/components/v1/page-shell";
import { business, dayNames, openingHours } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/v1/icons";

export const metadata: Metadata = {
  title: "Contacto · Café & Cacao José Antonio",
  description: `Visítanos en ${business.address} o escríbenos por WhatsApp.`,
};

// Spec 4.6: shop details, map and a contact form stored for the admin panel.
export default function ContactoPage() {
  const days = [1, 2, 3, 4, 5, 6, 7];
  return (
    <PageShell title="Contacto" subtitle="Estamos cerca de ti" image="/img/stock/taza-cafe-granos.jpg" imagePosition="50% 45%">
      <section className="v1-wrap v1-section grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="v1-card min-w-0 space-y-9 p-6 sm:p-8">
          <div>
            <h2 className="v1-eyebrow">Tienda</h2>
            <p className="mt-3 text-[1.125rem]">{business.address}</p>
            <a href={business.mapsUrl} target="_blank" rel="noopener" className="v1-link mt-2">Cómo llegar <span aria-hidden>→</span></a>
          </div>
          <div>
            <h2 className="v1-eyebrow">Horario</h2>
            <dl className="mt-3 grid max-w-[24rem] grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[0.9375rem]">
              {days.map((d) => (
                <div key={d} className="contents">
                  <dt>{dayNames[d]}</dt>
                  <dd className="tnum flex flex-wrap gap-x-2 text-cafe-3">
                    {openingHours[d].length
                      ? openingHours[d].map(([a, b], i) => (
                          <span key={a} className="whitespace-nowrap">{i > 0 && "y "}{a}–{b}</span>
                        ))
                      : "Cerrado"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="v1-eyebrow">Escríbenos</h2>
            <p className="tnum mt-3">Teléfono y WhatsApp: {business.phoneDisplay}</p>
            <a href={whatsappLink("¡Hola! Quiero hacer una consulta.")} target="_blank" rel="noopener" className="v1-btn v1-btn-wa mt-4">
              <IconWhatsApp className="h-5 w-5" /> Escribir por WhatsApp
            </a>
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              <a href={business.instagram} target="_blank" rel="noopener" className="v1-link">Instagram</a>
              <a href={business.facebook} target="_blank" rel="noopener" className="v1-link">Facebook</a>
              <a href={business.tiktok} target="_blank" rel="noopener" className="v1-link">TikTok</a>
            </p>
          </div>
        </div>
        <div className="v1-card min-h-[22rem] overflow-hidden bg-crema-2 lg:min-h-full">
          <iframe title={`Mapa: ${business.address}`} src={business.mapsEmbed} loading="lazy" className="h-full min-h-[22rem] w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
      <section aria-labelledby="mensaje" className="bg-crema-2">
        <div className="v1-wrap v1-section">
          <div className="v1-card mx-auto max-w-[44rem] p-6 sm:p-10">
            <h2 id="mensaje" className="v1-h2">Déjanos un mensaje</h2>
            <div className="relative mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
