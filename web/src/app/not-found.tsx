import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/v1/page-shell";

export const metadata: Metadata = { title: "Página no encontrada · Café & Cacao José Antonio", robots: { index: false } };

export default function NotFound() {
  return (
    <PageShell title="Página no encontrada" highlight="no encontrada" subtitle="La dirección no existe o cambió de lugar.">
      <section className="v1-section">
        <div className="v1-wrap flex flex-col items-start gap-6">
          <p className="v1-lead max-w-[48ch]">Puedes volver al inicio o ver nuestros productos.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="v1-btn v1-btn-cafe">Ir al inicio <span aria-hidden className="arr">→</span></Link>
            <Link href="/tienda" className="v1-btn v1-btn-dorado">Ver la tienda <span aria-hidden className="arr">→</span></Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
