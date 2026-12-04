import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { listMessages } from "@/lib/messages";
import { toggleMessageRead } from "../../actions";

export default function MessagesPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando mensajes…</p>}>
      <Messages />
    </Suspense>
  );
}

const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima" });

// Messages sent from /contacto (spec 4.6).
async function Messages() {
  await requireAdmin();
  const list = await listMessages();
  const unread = list.filter((m) => !m.read).length;
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Mensajes</h1>
      <p className="mt-2 text-ink-soft">{list.length ? `${list.length} mensajes, ${unread} sin leer.` : "Aún no hay mensajes."}</p>
      <ul className="mt-6 space-y-4">
        {list.map((m) => (
          <li key={m.id} className={`sheet px-4 py-4 sm:px-6 ${m.read ? "opacity-70" : ""}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-bold">
                {!m.read && <span className="mr-2 rounded bg-yellow px-1.5 text-[0.8rem]">Nuevo</span>}
                {m.name} · <span className="font-normal break-all">{m.contact}</span>
              </p>
              <time className="text-[0.9rem] text-ink-soft" dateTime={m.createdAt.toISOString()}>{fmt.format(m.createdAt)}</time>
            </div>
            {m.subject && <p className="mt-1 font-medium">{m.subject}</p>}
            <p className="mt-2 whitespace-pre-line break-words">{m.body}</p>
            <form action={toggleMessageRead.bind(null, m.id, !m.read)} className="mt-3">
              <button type="submit" className="min-h-11 border-2 border-ink px-3 text-[0.9rem] font-medium hover:bg-ink hover:text-paper">
                {m.read ? "Marcar como no leído" : "Marcar como leído"}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
