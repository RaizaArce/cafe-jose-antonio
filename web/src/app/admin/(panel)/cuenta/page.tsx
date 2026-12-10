import { Suspense } from "react";
import { requireStaff } from "@/lib/admin-auth";
import { ROLE_LABEL } from "@/lib/staff";
import { OwnPasswordForm } from "../staff-forms";

export default function AccountPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const me = await requireStaff();
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Mi cuenta</h1>
      <p className="mt-2 text-ink-soft">
        {me.name} · @{me.username} · {ROLE_LABEL[me.role]}
      </p>
      <section aria-labelledby="clave" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="clave" className="font-display text-[1.4rem] font-bold">
          Cambiar contraseña
        </h2>
        <p className="mt-1 text-ink-soft">Al cambiarla se cierran tus otras sesiones abiertas.</p>
        <div className="mt-3">
          <OwnPasswordForm />
        </div>
      </section>
    </>
  );
}
