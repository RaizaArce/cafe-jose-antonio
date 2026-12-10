import Link from "next/link";
import { Suspense } from "react";
import { canVerify, requireStaff } from "@/lib/admin-auth";
import { countToVerify } from "@/lib/payments-review";
import { limaDate, limaDayStart } from "@/lib/lima-date";
import { listAdminProducts } from "@/lib/products-admin";
import { dashboard } from "@/lib/sales";
import { Thumb } from "../thumb";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Home />
    </Suspense>
  );
}

const soles = (c: number) => `S/ ${(c / 100).toFixed(2)}`;
const CHANNEL: Record<string, string> = { tienda: "Tienda", whatsapp: "WhatsApp", web: "Web", agente: "WhatsApp (IA)" };
const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="sheet px-4 py-4 sm:px-6">
      <h2 className="font-display text-[1.3rem] font-bold">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}

async function Home() {
  const me = await requireStaff();
  const today = limaDate();
  const monthStart = limaDayStart(`${today.slice(0, 8)}01`)!;
  const [day, month] = await Promise.all([dashboard(limaDayStart(today)!), dashboard(monthStart)]);
  const sum = (rows: { cents: number; n: number }[]) => rows.reduce((a, r) => ({ cents: a.cents + r.cents, n: a.n + r.n }), { cents: 0, n: 0 });
  const d = sum(day.byChannel);
  const m = sum(month.byChannel);
  const isAdmin = me.role !== "vendedor";
  const toVerify = canVerify(me) ? await countToVerify() : 0;
  const unfinished = isAdmin ? (await listAdminProducts()).filter((p) => p.missing.length) : [];

  if (!isAdmin) return <SellerHome name={me.name} toVerify={toVerify} pending={day.pending} low={day.low} sold={d} />;

  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Hola, {me.name.split(" ")[0]}</h1>
      <p className="mt-2 text-ink-soft">Resumen de hoy y del mes. Solo cuenta ventas pagadas.</p>

      {toVerify > 0 && (
        <p className="mt-4 border-l-4 border-yellow bg-paper-deep px-3 py-2">
          <strong>{toVerify === 1 ? "1 pago" : `${toVerify} pagos`} de WhatsApp por verificar.</strong>{" "}
          <Link href="/admin/pagos" className="font-medium">
            Revisar ahora →
          </Link>
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/admin/ventas/nueva" className="inline-flex min-h-12 items-center border-2 border-ink bg-ink px-5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] text-paper no-underline hover:bg-roast">
          + Nueva venta
        </Link>
        {isAdmin && (
          <Link href="/admin/productos/nuevo" className="inline-flex min-h-12 items-center border-2 border-ink px-5 font-display text-[0.95rem] font-medium uppercase tracking-[0.12em] no-underline hover:bg-ink hover:text-paper">
            + Nuevo producto
          </Link>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Vendido hoy</dt>
          <dd className="tabular font-display text-[1.7rem] font-bold">{soles(d.cents)}</dd>
          <dd className="text-[0.9rem] text-ink-soft">{d.n} {d.n === 1 ? "venta" : "ventas"}</dd>
        </div>
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Vendido este mes</dt>
          <dd className="tabular font-display text-[1.7rem] font-bold">{soles(m.cents)}</dd>
          <dd className="text-[0.9rem] text-ink-soft">{m.n} {m.n === 1 ? "venta" : "ventas"}</dd>
        </div>
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Pendientes de pago</dt>
          <dd className={`tabular font-display text-[1.7rem] font-bold ${day.pending.length ? "text-gourmet" : ""}`}>{day.pending.length}</dd>
        </div>
        <div className="sheet px-4 py-3">
          <dt className="text-ink-soft">Con stock bajo</dt>
          <dd className={`tabular font-display text-[1.7rem] font-bold ${day.low.length ? "text-gourmet" : ""}`}>{day.low.length}</dd>
        </div>
      </dl>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Hoy por canal">
          {day.byChannel.length === 0 ? (
            <p className="text-ink-soft">Aún no hay ventas pagadas hoy.</p>
          ) : (
            <ul>
              {day.byChannel.map((r) => (
                <li key={r.source} className="rule-b flex justify-between py-2">
                  <span>
                    {CHANNEL[r.source] ?? r.source} <span className="text-ink-soft">· {r.n}</span>
                  </span>
                  <span className="tabular">{soles(r.cents)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/ventas" className="mt-2 inline-block">
            Ver ventas →
          </Link>
        </Card>

        <Card title="Pendientes de pago">
          {day.pending.length === 0 ? (
            <p className="text-ink-soft">Nada pendiente.</p>
          ) : (
            <ul>
              {day.pending.map((p) => (
                <li key={p.code} className="rule-b flex flex-wrap justify-between gap-2 py-2">
                  <Link href={`/admin/ventas/${p.code}`} className="tabular font-medium">
                    {p.code}
                  </Link>
                  <span className="min-w-0 flex-1 text-ink-soft">
                    {p.customerName} · {CHANNEL[p.source] ?? p.source} · {fmt.format(p.createdAt)}
                  </span>
                  <span className="tabular">{soles(p.totalCents)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Stock bajo o agotado">
          {day.low.length === 0 ? (
            <p className="text-ink-soft">Todo con stock suficiente (o no se cuenta su stock).</p>
          ) : (
            <ul>
              {day.low.map((s) => (
                <li key={`${s.productId}-${s.label}`} className="rule-b flex items-center justify-between gap-2 py-2">
                  {isAdmin ? (
                    <Link href={`/admin/productos/${s.productId}#presentaciones`} className="flex items-center gap-3">
                      <Thumb src={s.image} />
                      {s.name} · {s.label}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-3">
                      <Thumb src={s.image} />
                      {s.name} · {s.label}
                    </span>
                  )}
                  <span className={`tabular font-bold ${s.stock === 0 ? "text-gourmet" : ""}`}>{s.stock === 0 ? "agotado" : `quedan ${s.stock}`}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Productos sin terminar">
          {unfinished.length === 0 ? (
            <p className="text-ink-soft">Todos los productos están completos.</p>
          ) : (
            <ul>
              {unfinished.slice(0, 5).map((p) => (
                <li key={p.id} className="rule-b flex flex-wrap items-center justify-between gap-2 py-2">
                  <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3">
                    <Thumb src={p.image} />
                    {p.name}
                  </Link>
                  <span className="text-ink-soft">Falta: {p.missing.join(", ").toLowerCase()}</span>
                </li>
              ))}
            </ul>
          )}
          {unfinished.length > 5 && (
            <Link href="/admin/productos" className="mt-2 inline-block">
              y {unfinished.length - 5} más → ver productos
            </Link>
          )}
        </Card>
      </div>
    </>
  );
}

type Pending = Awaited<ReturnType<typeof dashboard>>["pending"];
type Low = Awaited<ReturnType<typeof dashboard>>["low"];

/** Seller view: big buttons for the daily tasks, nothing to configure. */
function SellerHome({ name, toVerify, pending, low, sold }: { name: string; toVerify: number; pending: Pending; low: Low; sold: { cents: number; n: number } }) {
  const tile =
    "flex min-h-24 flex-col justify-center border-2 border-ink px-5 py-4 no-underline hover:bg-ink hover:text-paper";
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Hola, {name.split(" ")[0]}</h1>
      <p className="mt-2 text-ink-soft">
        Hoy llevas {sold.n} {sold.n === 1 ? "venta pagada" : "ventas pagadas"} ({soles(sold.cents)}).
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/ventas/nueva" className={`${tile} bg-ink text-paper hover:bg-roast`}>
          <span className="font-display text-[1.4rem] font-bold">+ Nueva venta</span>
          <span className="text-paper/80">Registrar una venta en tienda o por WhatsApp</span>
        </Link>
        <Link href="/admin/ventas" className={tile}>
          <span className="font-display text-[1.4rem] font-bold">Ventas</span>
          <span>Ver, cobrar o anular ventas</span>
        </Link>
        {toVerify > 0 && (
          <Link href="/admin/pagos" className={`${tile} border-yellow bg-paper-deep`}>
            <span className="font-display text-[1.4rem] font-bold">Pagos por verificar · {toVerify}</span>
            <span>Revisar comprobantes de WhatsApp</span>
          </Link>
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Esperando pago">
          {pending.length === 0 ? (
            <p className="text-ink-soft">Nada pendiente.</p>
          ) : (
            <ul>
              {pending.map((p) => (
                <li key={p.code} className="rule-b flex flex-wrap justify-between gap-2 py-2">
                  <Link href={`/admin/ventas/${p.code}`} className="tabular font-medium">
                    {p.code}
                  </Link>
                  <span className="min-w-0 flex-1 text-ink-soft">{p.customerName}</span>
                  <span className="tabular">{soles(p.totalCents)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Por agotarse">
          {low.length === 0 ? (
            <p className="text-ink-soft">Todo con stock suficiente.</p>
          ) : (
            <ul>
              {low.map((s) => (
                <li key={`${s.productId}-${s.label}`} className="rule-b flex items-center justify-between gap-2 py-2">
                  <span className="flex items-center gap-3">
                    <Thumb src={s.image} />
                    {s.name} · {s.label}
                  </span>
                  <span className={`tabular font-bold ${s.stock === 0 ? "text-gourmet" : ""}`}>{s.stock === 0 ? "agotado" : `quedan ${s.stock}`}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
