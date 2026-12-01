import type { Metadata } from "next";
import { ShopShell } from "@/components/shop-shell";
import { LookupForm } from "./lookup-form";

export const metadata: Metadata = {
  title: "Consulta tu pedido · Café & Cacao José Antonio",
};

export default function LookupPage() {
  return (
    <ShopShell crumb="Consulta tu pedido">
      <div className="sheet mt-4 max-w-[34rem] px-5 py-8 sm:px-8">
        <h1 className="font-display text-[2.4rem] font-bold leading-none">
          Consulta tu <span className="font-script text-caramel-ink">pedido</span>
        </h1>
        <p className="mt-3 text-ink-soft">
          Escribe el número de pedido (empieza con JA-) y el celular que usaste al comprar. Te llevamos a tu pedido para
          ver cómo va o terminar de pagarlo.
        </p>
        <LookupForm />
      </div>
    </ShopShell>
  );
}
