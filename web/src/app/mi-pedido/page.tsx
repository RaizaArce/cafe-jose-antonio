import type { Metadata } from "next";
import { PageShell } from "@/components/v1/page-shell";
import { OrderList } from "@/components/v1/order-list";

export const metadata: Metadata = { title: "Mi pedido · Café & Cacao José Antonio", robots: { index: false } };

export default function MiPedidoPage() {
  return (
    <PageShell title="Mi pedido" subtitle="Revisa tus productos y envíalos en un solo mensaje de WhatsApp.">
      <section className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8">
        <OrderList />
      </section>
    </PageShell>
  );
}
