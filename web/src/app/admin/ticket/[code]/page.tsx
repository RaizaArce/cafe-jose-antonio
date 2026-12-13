import { notFound } from "next/navigation";
import { Suspense } from "react";
import { business } from "@/data/site";
import { requireStaff } from "@/lib/admin-auth";
import { paymentMethodLabel } from "@/lib/order-labels";
import { getSale } from "@/lib/sales";
import { getShop } from "@/lib/shop";
import { AutoPrint } from "./auto-print";

// Printable sale note. ?f= one of FORMATS (thermal rolls 58/80 mm, sheets
// A5/A4/Carta). ?copia=preparacion prints the items without prices (kitchen,
// packing). It is NOT a tax receipt: the boleta/factura is issued apart.

export const metadata = { title: "Nota de venta", robots: { index: false } };

export default function TicketPage(props: PageProps<"/admin/ticket/[code]">) {
  return (
    <Suspense fallback={null}>
      <Ticket {...props} />
    </Suspense>
  );
}

const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });
const CHANNEL: Record<string, string> = { tienda: "Tienda", whatsapp: "WhatsApp", web: "Web", agente: "WhatsApp" };
// Common sizes in Peru: thermal rolls of 58 and 80 mm; A4, A5 and Carta sheets.
const FORMATS = {
  "80": { label: "Ticketera 80 mm", page: "80mm auto", margin: "3mm 4mm", width: "72mm", font: "12px", sheet: false },
  "58": { label: "Ticketera 58 mm", page: "58mm auto", margin: "2mm 3mm", width: "48mm", font: "10.5px", sheet: false },
  a5: { label: "Hoja A5", page: "A5", margin: "10mm", width: "120mm", font: "12px", sheet: true },
  a4: { label: "Hoja A4", page: "A4", margin: "15mm", width: "170mm", font: "13px", sheet: true },
  carta: { label: "Hoja Carta", page: "letter", margin: "15mm", width: "176mm", font: "13px", sheet: true },
} as const;
type Format = keyof typeof FORMATS;

async function Ticket({ params, searchParams }: PageProps<"/admin/ticket/[code]">) {
  await requireStaff();
  const { code } = await params;
  const sp = await searchParams;
  const f: Format = typeof sp.f === "string" && sp.f in FORMATS ? (sp.f as Format) : "80";
  const F = FORMATS[f];
  const prep = sp.copia === "preparacion";
  const [s, shop] = await Promise.all([getSale(code), getShop()]);
  if (!s) notFound();

  const pay = s.payments.find((p) => p.status === "aprobado");
  const paid = ["pagado", "preparando", "enviado", "listo_recojo", "entregado"].includes(s.status);
  const state = s.status === "cancelado" ? "ANULADA" : paid ? "PAGADO" : "PENDIENTE DE PAGO";
  const small = f === "58";
  const ig = shop.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/$/, "");

  return (
    <>
      <style>{`
        @page { size: ${F.page}; margin: ${F.margin}; }
        html, body { background: #fff !important; }
        .tk { width: ${F.width}; margin: 0 auto; color: #000; font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
              font-size: ${F.font}; line-height: 1.35; }
        .tk .sep { border-top: 1px dashed #000; margin: 6px 0; }
        .tk .row { display: flex; justify-content: space-between; gap: 8px; }
        .tk .c { text-align: center; }
        @media screen { .tk { padding: 16px; margin-top: 16px; box-shadow: 0 0 0 1px #ddd; } }
        @media print { .no-print { display: none !important; } }
      `}</style>
      <main className="tk">
        <div className="c">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-abuelo.svg" alt="" style={{ width: small ? 34 : 46, height: small ? 34 : 46, margin: "0 auto 4px" }} />
          <div style={{ fontWeight: 700, fontSize: "1.15em", letterSpacing: ".04em" }}>{business.name.toUpperCase()}</div>
          <div>{shop.address}</div>
          <div>WhatsApp {shop.phoneDisplay}</div>
        </div>

        <div className="sep" />
        <div className="c" style={{ fontWeight: 700, fontSize: "1.1em" }}>{prep ? "ORDEN DE PREPARACIÓN" : "NOTA DE VENTA"}</div>
        <div className="c" style={{ fontWeight: 700, fontSize: "1.35em", letterSpacing: ".05em" }}>{s.code}</div>
        <div className="sep" />

        <div className="row"><span>Fecha</span><span>{fmt.format(s.createdAt)}</span></div>
        <div className="row"><span>Canal</span><span>{CHANNEL[s.source] ?? s.source}</span></div>
        <div className="row"><span>Cliente</span><span style={{ textAlign: "right" }}>{s.customerName}</span></div>
        {s.phone !== "—" && <div className="row"><span>Celular</span><span>{s.phone}</span></div>}
        <div className="row"><span>Atendió</span><span>{s.by ?? "—"}</span></div>

        <div className="sep" />
        {s.items.map((it) => (
          <div key={it.id} style={{ marginBottom: 4 }}>
            <div style={{ fontWeight: 600 }}>
              {prep && `${it.qty} × `}
              {it.name}
            </div>
            <div className="row">
              <span>
                {it.presentation}
                {it.option ? ` · ${it.option}` : ""}
              </span>
              {!prep && (
                <span>
                  {it.qty} × {soles(it.unitPriceCents)} = {soles(it.unitPriceCents * it.qty)}
                </span>
              )}
            </div>
          </div>
        ))}
        <div className="sep" />

        {prep ? (
          <div className="row" style={{ fontWeight: 700 }}>
            <span>Productos</span>
            <span>{s.items.reduce((n, it) => n + it.qty, 0)}</span>
          </div>
        ) : (
          <>
            <div className="row"><span>Subtotal</span><span>{soles(s.subtotalCents)}</span></div>
            {s.discountCents > 0 && <div className="row"><span>Descuento</span><span>− {soles(s.discountCents)}</span></div>}
            {s.shippingCents > 0 && <div className="row"><span>Envío</span><span>{soles(s.shippingCents)}</span></div>}
            <div className="row" style={{ fontWeight: 700, fontSize: "1.3em", marginTop: 2 }}>
              <span>TOTAL</span>
              <span>{soles(s.totalCents)}</span>
            </div>
            <div className="row" style={{ marginTop: 4 }}>
              <span>{pay ? paymentMethodLabel[pay.method] : "Pago"}</span>
              <span style={{ fontWeight: 700 }}>{state}</span>
            </div>
          </>
        )}
        {s.notes && (
          <>
            <div className="sep" />
            <div>Nota: {s.notes}</div>
          </>
        )}

        <div className="sep" />
        {!prep && (
          <div className="c" style={{ fontSize: ".9em" }}>
            Documento interno. No es comprobante de pago.
            <br />
            Solicite su boleta o factura.
          </div>
        )}
        <div className="c" style={{ marginTop: 6, fontWeight: 700 }}>¡Gracias por su preferencia!</div>
        <div className="c" style={{ fontStyle: "italic" }}>{business.slogan}</div>
        <div className="c">{ig}</div>
      </main>
      <AutoPrint format={f} options={Object.entries(FORMATS).map(([value, o]) => ({ value, label: o.label }))} />
    </>
  );
}
