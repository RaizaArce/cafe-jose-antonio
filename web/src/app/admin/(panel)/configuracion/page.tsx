import { Suspense } from "react";
import { agentConfigured } from "@/lib/agent";
import { requireAdmin } from "@/lib/admin-auth";
import { getSetting } from "@/lib/catalog";
import { getShop } from "@/lib/shop";
import { PaymentDetailsForm } from "../pagos/pay-forms";
import { ShopForm } from "./shop-form";

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Settings />
    </Suspense>
  );
}

const KEYS = ["pago_titular", "pago_yape", "pago_plin", "pago_cuentas", "pago_instrucciones"] as const;

async function Settings() {
  await requireAdmin();
  const values = Object.fromEntries(await Promise.all(KEYS.map(async (k) => [k, await getSetting(k)])));
  const ai = agentConfigured();
  const shop = await getShop();
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Configuración</h1>

      <section aria-labelledby="negocio" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="negocio" className="font-display text-[1.4rem] font-bold">
          Datos del negocio
        </h2>
        <p className="mt-1 max-w-[70ch] text-ink-soft">Se muestran en la web. Al guardar, el cambio sale al instante. A este WhatsApp llegan los pedidos de la tienda.</p>
        <div className="mt-4">
          <ShopForm v={{ whatsapp: shop.phoneDisplay, address: shop.address, hours: shop.hours, facebook: shop.facebook, instagram: shop.instagram, tiktok: shop.tiktok }} />
        </div>
      </section>

      <section aria-labelledby="pago" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="pago" className="font-display text-[1.4rem] font-bold">
          Datos de pago
        </h2>
        <p className="mt-1 max-w-[70ch] text-ink-soft">Son los que el asistente de WhatsApp da a los clientes y con los que se revisa el destinatario de cada captura. Revísalos con cuidado.</p>
        <div className="mt-4">
          <PaymentDetailsForm v={values} />
        </div>
      </section>

      <section aria-labelledby="ia" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="ia" className="font-display text-[1.4rem] font-bold">
          Conexión con el asistente de WhatsApp
        </h2>
        <ul className="mt-2 space-y-1">
          <li>
            Clave de acceso (AGENT_API_KEY): <strong>{ai.key ? "configurada" : "falta"}</strong>
          </li>
          <li>
            Aviso de pagos (AGENT_WEBHOOK_URL): <strong>{ai.webhook ? "configurado" : "falta"}</strong>
          </li>
        </ul>
        <p className="mt-2 max-w-[70ch] text-ink-soft">Estos dos valores los configura el técnico en el servidor. Sin ellos, el asistente no puede registrar pedidos ni enterarse de los pagos aprobados.</p>
      </section>
    </>
  );
}
