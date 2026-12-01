import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { freeShippingFromCents, listZones } from "@/lib/catalog";
import { FreeShippingForm, NewZoneForm, ZoneRow } from "../catalog-forms";

export default function ShippingPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando tarifas…</p>}>
      <Shipping />
    </Suspense>
  );
}

async function Shipping() {
  await requireAdmin();
  const [zones, freeFrom] = await Promise.all([listZones(), freeShippingFromCents()]);
  const sections = [
    { delivery: "chiclayo" as const, title: "Delivery en Chiclayo", unit: "distrito" },
    { delivery: "provincia" as const, title: "Envío a provincia", unit: "departamento" },
  ];
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Envíos</h1>
      <p className="mt-2 max-w-[60ch] text-ink-soft">
        El cliente elige su destino en el checkout y paga el precio de esta tabla. Desactiva un destino para dejar de
        ofrecerlo. Precios iniciales referenciales del prototipo.
      </p>

      <section aria-label="Envío gratis" className="sheet mt-6 px-4 py-5 sm:px-6">
        <FreeShippingForm cents={freeFrom} />
      </section>

      <div className="mt-6 space-y-6">
        {sections.map((s) => (
          <section key={s.delivery} aria-labelledby={`zonas-${s.delivery}`} className="sheet px-4 py-2 pb-5 sm:px-6">
            <h2 id={`zonas-${s.delivery}`} className="rule-b py-3 font-display text-[1.4rem] font-bold">
              {s.title} · por {s.unit}
            </h2>
            {zones
              .filter((z) => z.delivery === s.delivery)
              .map((z) => (
                <ZoneRow key={z.id} id={z.id} name={z.name} cents={z.cents} eta={z.eta} active={z.active} />
              ))}
            <NewZoneForm delivery={s.delivery} />
          </section>
        ))}
      </div>
    </>
  );
}
