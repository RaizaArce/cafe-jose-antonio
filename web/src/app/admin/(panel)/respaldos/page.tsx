import { Suspense } from "react";
import { requireStaff } from "@/lib/admin-auth";
import { listBackups } from "@/lib/backups";

export default function BackupsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Backups />
    </Suspense>
  );
}

const LABEL: Record<string, string> = { "base.dump": "Base de datos", "fotos.tar.gz": "Fotos", "comprobantes.tar.gz": "Comprobantes" };
const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
const when = (n: string) => `${n.slice(8, 10)}/${n.slice(5, 7)}/${n.slice(0, 4)} ${n.slice(11, 13)}:${n.slice(13, 15)}`;

async function Backups() {
  await requireStaff(["super"]);
  const list = await listBackups();
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Respaldos</h1>
      <p className="mt-2 max-w-[70ch] text-ink-soft">
        Cada día, después de las 3:00 a. m., el servidor guarda una copia de la base de datos (ventas, productos, usuarios), las fotos y los comprobantes. Se guardan los últimos 14 días.
      </p>
      <p className="mt-2 max-w-[70ch] border-l-4 border-yellow bg-paper-deep px-3 py-2">
        Recomendado: una vez por semana descarga el último respaldo y guárdalo en Google Drive o una USB. Si el servidor falla, esa copia permite recuperar todo.
      </p>

      {list === null ? (
        <p className="sheet mt-5 px-5 py-8 text-center text-ink-soft">Los respaldos automáticos solo funcionan en el servidor publicado.</p>
      ) : list.length === 0 ? (
        <p className="sheet mt-5 px-5 py-8 text-center text-ink-soft">Aún no hay respaldos. El primero se crea unos minutos después de encender el servidor.</p>
      ) : (
        <ul className="sheet mt-5">
          {list.map((b, i) => (
            <li key={b.name} className="rule-b flex flex-wrap items-center justify-between gap-3 px-4 py-3 last:border-b-0 sm:px-6">
              <span className="font-medium">
                {when(b.name)}
                {i === 0 && <span className="ml-2 bg-yellow px-1.5 text-[0.8rem] font-bold text-ink">último</span>}
              </span>
              <span className="flex flex-wrap gap-2">
                {b.files.map((f) => (
                  <a
                    key={f.name}
                    href={`/admin/respaldo-descarga?d=${b.name}&f=${f.name}`}
                    className="inline-flex min-h-11 items-center border-2 border-ink px-3 text-[0.95rem] no-underline hover:bg-ink hover:text-paper"
                  >
                    ↓ {LABEL[f.name]} · {size(f.bytes)}
                  </a>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
