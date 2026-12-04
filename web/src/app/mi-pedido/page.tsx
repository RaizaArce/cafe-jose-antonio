import type { Metadata } from "next";
import { PageShell } from "@/components/v1/page-shell";
import { OrderList } from "@/components/v1/order-list";

export const metadata: Metadata = { title: "Mi pedido · Café & Cacao José Antonio", robots: { index: false } };

export default function MiPedidoPage() {
  return (
    <PageShell title="Mi pedido" eyebrow="Tu pedido" subtitle="Revisa tus productos y envíalos en un solo mensaje de WhatsApp." image="/img/stock/saco-granos-cafe.jpg" imagePosition="70% 50%">
      <section className="v1-wrap pb-[clamp(4rem,3rem+5vw,8rem)] pt-10">
        <OrderList />
      </section>
    </PageShell>
  );
}
