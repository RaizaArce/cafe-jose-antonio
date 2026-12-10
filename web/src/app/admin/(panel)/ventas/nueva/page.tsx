import Link from "next/link";
import { Suspense } from "react";
import { requireStaff } from "@/lib/admin-auth";
import { listSellable } from "@/lib/sales";
import { SaleScreen } from "./sale-screen";

export default function NewSalePage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando productos…</p>}>
      <NewSale />
    </Suspense>
  );
}

async function NewSale() {
  await requireStaff();
  const items = await listSellable();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[2.4rem] font-bold leading-none">Nueva venta</h1>
        <Link href="/admin/ventas" className="text-ink">
          Ver ventas →
        </Link>
      </div>
      <p className="mt-2 max-w-[70ch] text-ink-soft">Para ventas en tienda o por WhatsApp. Al cobrar, el stock baja solo. Esto no reemplaza la boleta o factura electrónica.</p>
      <div className="mt-5">
        <SaleScreen items={items} />
      </div>
    </>
  );
}
