import { Suspense } from "react";
import { requireStaff } from "@/lib/admin-auth";
import { listStaff, ROLE_LABEL } from "@/lib/staff";
import { NewUserForm, UserRow } from "../staff-forms";

export default function UsersPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando usuarios…</p>}>
      <Users />
    </Suspense>
  );
}

const fmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima" });

async function Users() {
  const me = await requireStaff(["super"]);
  const users = await listStaff();
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Usuarios</h1>
      <ul className="mt-3 max-w-[70ch] list-disc space-y-1 pl-5 text-ink-soft">
        <li>
          <strong className="text-ink">{ROLE_LABEL.super}</strong>: todo, incluido crear usuarios.
        </li>
        <li>
          <strong className="text-ink">{ROLE_LABEL.admin}</strong>: productos, precios, stock, fotos y pedidos.
        </li>
        <li>
          <strong className="text-ink">{ROLE_LABEL.vendedor}</strong>: registrar ventas y ver pedidos. Con «Verifica pagos» también aprueba comprobantes.
        </li>
      </ul>
      <p className="mt-2 max-w-[70ch] text-ink-soft">
        Para que alguien deje de entrar, desmarca <strong className="text-ink">Activo</strong>; su historial se conserva.
      </p>

      <section aria-labelledby="nuevo" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="nuevo" className="font-display text-[1.4rem] font-bold">
          Nuevo usuario
        </h2>
        <div className="mt-3">
          <NewUserForm />
        </div>
      </section>

      <section aria-labelledby="lista" className="sheet mt-6 px-4 py-2 sm:px-6">
        <h2 id="lista" className="rule-b py-3 font-display text-[1.4rem] font-bold">
          Usuarios ({users.length})
        </h2>
        {users.map((u) => (
          <UserRow
            key={u.id}
            isMe={u.id === me.id}
            u={{ id: u.id, name: u.name, username: u.username, role: u.role, active: u.active, canVerify: u.canVerifyPayments, lastLogin: u.lastLoginAt ? fmt.format(u.lastLoginAt) : "nunca" }}
          />
        ))}
      </section>
    </>
  );
}
