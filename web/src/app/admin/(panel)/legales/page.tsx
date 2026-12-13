import { Suspense } from "react";
import { legalPages, type LegalId } from "@/data/legal";
import { requireAdmin } from "@/lib/admin-auth";
import { getShop } from "@/lib/shop";
import { getLegal } from "@/lib/site-content";
import { LegalForm } from "../web-forms";

export default function LegalTextsPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Texts />
    </Suspense>
  );
}

async function Texts() {
  await requireAdmin();
  const ids = Object.keys(legalPages) as LegalId[];
  const [shop, ...texts] = await Promise.all([getShop(), ...ids.map(getLegal)]);
  const fill = { "{direccion}": shop.address, "{whatsapp}": shop.phoneDisplay };
  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Textos legales</h1>
      <p className="mt-2 max-w-[70ch] text-ink-soft">
        Donde dice <code>{"{direccion}"}</code> y <code>{"{whatsapp}"}</code>, la web pone sola los datos de Ajustes → Configuración. Déjalos así.
      </p>
      {ids.map((id, i) => (
        <section key={id} aria-labelledby={id} className="sheet mt-6 px-4 py-4 sm:px-6">
          <h2 id={id} className="font-display text-[1.4rem] font-bold">
            {legalPages[id].title}
          </h2>
          <p className="mt-1 text-ink-soft">
            Última actualización: {texts[i].updated} · {texts[i].approved ? "aprobado" : "la web lo muestra como borrador"} ·{" "}
            <a href={legalPages[id].path} target="_blank" rel="noopener">
              Ver en la web
            </a>
          </p>
          <div className="mt-4">
            <LegalForm id={id} body={texts[i].body} approved={texts[i].approved} fill={fill} />
          </div>
        </section>
      ))}
    </>
  );
}
