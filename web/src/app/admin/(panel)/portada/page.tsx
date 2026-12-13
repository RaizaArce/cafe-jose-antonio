import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { getHome, getNotice } from "@/lib/site-content";
import { HomeForm, NoticeForm } from "../web-forms";

export default function CoverPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Cover />
    </Suspense>
  );
}

async function Cover() {
  await requireAdmin();
  const [home, notice] = await Promise.all([getHome(), getNotice()]);
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Portada y aviso</h1>

      <section aria-labelledby="aviso" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="aviso" className="font-display text-[1.4rem] font-bold">
          Aviso temporal
        </h2>
        <p className="mt-1 max-w-[70ch] text-ink-soft">
          Franja arriba de todas las páginas, para feriados, promociones o cambios de horario.{" "}
          <strong>{notice.visible ? "Ahora se está mostrando." : notice.on && notice.expired ? "Ya pasó su fecha: no se muestra." : "Ahora está apagado."}</strong>
        </p>
        <div className="mt-4">
          <NoticeForm text={notice.text} on={notice.on} until={notice.until} />
        </div>
      </section>

      <section aria-labelledby="portada" className="sheet mt-6 px-4 py-4 sm:px-6">
        <h2 id="portada" className="font-display text-[1.4rem] font-bold">
          Portada de Inicio
        </h2>
        <p className="mt-1 max-w-[70ch] text-ink-soft">La foto grande y el lema que se ven al entrar a la web.</p>
        <div className="mt-4">
          <HomeForm {...home} />
        </div>
      </section>
    </>
  );
}
