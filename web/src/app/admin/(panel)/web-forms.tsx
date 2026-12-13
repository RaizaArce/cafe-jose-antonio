"use client";

import { useRef, useState, useTransition } from "react";
import { ArticleBody } from "@/components/v1/article-body";
import { legalPages, type LegalId } from "@/data/legal";
import { normalizeBody } from "@/lib/article-text";
import { newArticle, removeArticle, saveArticle, saveHome, saveLegalText, saveNoticeText, type WebState } from "../web-actions";

// Forms of the panel menu "Web": articles, home cover, notice, legal texts.

const input = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const area = `${input} border-2 px-3 py-2 leading-relaxed`;
const primary =
  "min-h-11 border-2 border-ink bg-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60";
const small = "min-h-11 border-2 border-ink px-3 text-[0.9rem] text-ink hover:bg-ink hover:text-paper";
const label = "field-label block";
const check = "flex min-h-11 items-center gap-2";
const box = "h-4 w-4 shrink-0 accent-[var(--roast)]";

/** Sends the form by hand (not `action=`) so that a rejected one keeps what was typed. */
function useSave(save: (form: FormData) => Promise<WebState>) {
  const [state, setState] = useState<WebState>({});
  const [pending, start] = useTransition();
  return {
    state,
    pending,
    form: {
      onSubmit: (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          try {
            setState(await save(form));
          } catch (error) {
            // A redirect after creating is not a failure: let Next handle it.
            if (typeof error === "object" && error && "digest" in error && String(error.digest).startsWith("NEXT_REDIRECT")) throw error;
            setState({ error: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." });
          }
        });
      },
      onChange: () => setState({}),
    },
  };
}

function Save({ state, pending, children, ok = "Guardado. Ya se ve en la web." }: { state: WebState; pending: boolean; children: React.ReactNode; ok?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button className={primary} disabled={pending}>
        {children}
      </button>
      <span role="status" className={`text-[0.95rem] ${state.error ? "font-medium text-gourmet" : "text-ink-soft"}`}>
        {pending ? "Guardando…" : (state.error ?? (state.saved ? ok : ""))}
      </span>
    </div>
  );
}

/** Current photo, a picker with preview and a box to go back. Remounted after saving (see `key`). */
function PhotoField({ current, removeLabel, hint }: { current: string | null; removeLabel: string | null; hint: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview ?? current;
  return (
    <div className="grid gap-4 sm:grid-cols-[16rem_minmax(0,1fr)] sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {shown ? <img src={shown} alt="Foto elegida" className="aspect-[3/2] w-full border border-ink/30 bg-paper-deep object-cover" /> : <span className="grid aspect-[3/2] w-full place-items-center border border-dashed border-ink/40 text-ink-soft">Sin foto</span>}
      <div className="min-w-0">
        <label className="block">
          <span className={label}>{current ? "Cambiar foto" : "Elegir foto"}</span>
          <input
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
            className="mt-1 block min-h-11 w-full py-2 text-[0.95rem]"
            onChange={(e) => {
              if (preview) URL.revokeObjectURL(preview);
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
          />
        </label>
        <p className="text-[0.9rem] text-ink-soft">{hint}</p>
        {removeLabel && (
          <label className={check}>
            <input type="checkbox" name="removePhoto" className={box} /> {removeLabel}
          </label>
        )}
      </div>
    </div>
  );
}

/** Text box with buttons for the simple format and a live preview as on the site. */
function TextEditor({ value, fill, rows = 18 }: { value: string; fill?: Record<string, string>; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  // Puts the mark at the start of the line with the cursor, or of every selected line.
  function mark(prefix: (i: number) => string) {
    const el = ref.current;
    if (!el) return;
    const from = text.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const nl = text.indexOf("\n", el.selectionEnd);
    const to = nl === -1 ? text.length : nl;
    const lines = text
      .slice(from, to)
      .split("\n")
      .map((l, i) => prefix(i) + l.replace(/^(##|[-•*]|\d+[.)])\s+/, ""))
      .join("\n");
    el.focus();
    el.setRangeText(lines, from, to, "end");
    setText(el.value);
  }
  const preview = Object.entries(fill ?? {}).reduce((t, [k, v]) => t.replaceAll(k, v), normalizeBody(text));
  return (
    <div>
      <div className="mb-2 mt-1 flex flex-wrap gap-2">
        <button type="button" className={small} onClick={() => mark(() => "## ")}>
          Subtítulo
        </button>
        <button type="button" className={small} onClick={() => mark(() => "- ")}>
          • Lista
        </button>
        <button type="button" className={small} onClick={() => mark((i) => `${i + 1}. `)}>
          1. Pasos
        </button>
        <button type="button" className={small} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Ocultar vista previa" : "Ver vista previa"}
        </button>
      </div>
      <div className={open ? "grid gap-4 lg:grid-cols-2" : ""}>
        <textarea ref={ref} name="body" aria-label="Texto" value={text} onChange={(e) => setText(e.target.value)} rows={rows} required className={area} />
        {open && (
          <div className="v1 max-h-[40rem] min-w-0 overflow-y-auto border border-ink/30 bg-crema p-5 [overflow-wrap:anywhere]">
            <ArticleBody body={preview} />
          </div>
        )}
      </div>
      <p className="mt-1 text-[0.9rem] text-ink-soft">Escribe normal y deja una línea vacía entre párrafos. Para un subtítulo, una lista o pasos, pon el cursor en la línea y pulsa el botón.</p>
    </div>
  );
}

// ── Articles ────────────────────────────────────────────────────────────

export type ArticleValues = {
  id: string;
  category: string;
  title: string;
  summary: string;
  body: string;
  cover: string | null;
  coverIsAi: boolean;
  relatedProducts: string[];
  sources: string[];
  published: boolean;
  needsReview: boolean;
  sortOrder: number;
};

export function ArticleForm({ a, topics, products }: { a?: ArticleValues; topics: { id: string; label: string }[]; products: { id: string; name: string }[] }) {
  const { state, pending, form } = useSave(a ? saveArticle.bind(null, a.id) : newArticle);
  return (
    <form {...form} className="grid gap-6">
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <label>
          <span className={label}>Título *</span>
          <input name="title" defaultValue={a?.title} required maxLength={90} className={input} />
        </label>
        <label>
          <span className={label}>Tema *</span>
          <select name="category" defaultValue={a?.category ?? ""} required className={input}>
            <option value="" disabled>
              Elige…
            </option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className={label}>Resumen * (sale en la lista y debajo del título)</span>
          <textarea name="summary" defaultValue={a?.summary} required maxLength={220} rows={2} className={`${input} py-2`} />
        </label>
      </div>

      <div>
        <span className={label}>Texto *</span>
        <TextEditor value={a?.body ?? ""} />
      </div>

      <div>
        <PhotoField key={a?.cover ?? "none"} current={a?.cover ?? null} removeLabel={a?.cover ? "Quitar la foto" : null} hint="Mejor horizontal. JPG, PNG o WebP de hasta 8 MB." />
        <label className={check}>
          <input type="checkbox" name="coverIsAi" defaultChecked={a?.coverIsAi} className={box} /> La foto se hizo con inteligencia artificial (la web lo indica debajo)
        </label>
      </div>

      <details className="border-t border-ink/20 pt-3" open={!!a && (a.relatedProducts.length > 0 || a.sources.length > 0)}>
        <summary className="min-h-11 cursor-pointer py-2 font-medium">Opcional: productos relacionados, fuentes y orden</summary>
        <fieldset className="mt-2">
          <legend className={label}>Productos relacionados (salen al final del artículo)</legend>
          <div className="mt-1 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <label key={p.id} className={check}>
                <input type="checkbox" name="related" value={p.id} defaultChecked={a?.relatedProducts.includes(p.id)} className={box} /> <span className="min-w-0 [overflow-wrap:anywhere]">{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block">
          <span className={label}>Fuentes, una por línea (la web las numera)</span>
          <textarea name="sources" defaultValue={a?.sources.join("\n")} rows={3} className={`${input} py-2`} />
        </label>
        <label className="mt-4 block max-w-[14rem]">
          <span className={label}>Orden en la lista (menor sale primero)</span>
          <input name="sortOrder" defaultValue={a?.sortOrder ?? 0} inputMode="numeric" maxLength={4} className={input} />
        </label>
      </details>

      <div className="border-t border-ink/20 pt-4">
        {a?.needsReview && (
          <p className="mb-2 border-l-4 border-orange bg-paper-deep px-3 py-2">
            Este artículo habla de salud. Revisa que lo que dice sea correcto antes de publicarlo.
          </p>
        )}
        <label className={`${check} mb-3`}>
          <input type="checkbox" name="published" defaultChecked={a?.published} className={box} /> <span><strong>Publicado</strong> (sin marcar, queda como borrador y nadie lo ve)</span>
        </label>
        <Save state={state} pending={pending} ok="Guardado.">
          {a ? "Guardar artículo" : "Crear artículo"}
        </Save>
      </div>
    </form>
  );
}

export function DeleteArticle({ id, title }: { id: string; title: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className="min-h-11 text-gourmet underline disabled:opacity-60"
      onClick={() => {
        if (confirm(`¿Borrar «${title}»? No se puede deshacer. Si solo quieres ocultarlo, quita la marca «Publicado».`)) start(() => removeArticle(id));
      }}
    >
      {pending ? "Borrando…" : "Borrar artículo"}
    </button>
  );
}

// ── Home cover and notice ───────────────────────────────────────────────

export function HomeForm({ title, text, photo, ownPhoto }: { title: string; text: string; photo: string; ownPhoto: boolean }) {
  const { state, pending, form } = useSave(saveHome);
  return (
    <form {...form} className="grid gap-5">
      <label>
        <span className={label}>Lema (letras grandes) *</span>
        <input name="title" defaultValue={title} required maxLength={70} className={input} />
      </label>
      <label>
        <span className={label}>Frase de abajo</span>
        <textarea name="text" defaultValue={text} maxLength={180} rows={2} className={`${input} py-2`} />
      </label>
      <PhotoField key={photo} current={photo} removeLabel={ownPhoto ? "Volver a la foto original" : null} hint="Horizontal y grande (ideal 2400 px de ancho). El texto va a la izquierda: deja lo importante a la derecha." />
      <Save state={state} pending={pending}>
        Guardar portada
      </Save>
    </form>
  );
}

export function NoticeForm({ text, on, until }: { text: string; on: boolean; until: string }) {
  const { state, pending, form } = useSave(saveNoticeText);
  return (
    <form {...form} className="grid gap-4">
      <label>
        <span className={label}>Aviso (hasta 160 letras)</span>
        <input name="text" defaultValue={text} maxLength={160} placeholder="Ej.: El 25 de diciembre no atendemos. Volvemos el 26." className={input} />
      </label>
      <label className="max-w-[20rem]">
        <span className={label}>Mostrar hasta (vacío = hasta que lo apagues)</span>
        <input type="date" name="until" defaultValue={until} className={input} />
      </label>
      <label className={check}>
        <input type="checkbox" name="on" defaultChecked={on} className={box} /> <strong>Mostrar el aviso en la web</strong>
      </label>
      <Save state={state} pending={pending} ok="Guardado.">
        Guardar aviso
      </Save>
    </form>
  );
}

// ── Legal texts ─────────────────────────────────────────────────────────

export function LegalForm({ id, body, approved, fill }: { id: LegalId; body: string; approved: boolean; fill: Record<string, string> }) {
  const { state, pending, form } = useSave(saveLegalText.bind(null, id));
  return (
    <form {...form} className="grid gap-4">
      <TextEditor value={body} fill={fill} rows={16} />
      <label className={check}>
        <input type="checkbox" name="approved" defaultChecked={approved} className={box} /> <span>Texto revisado y aprobado por la empresa (quita el aviso «Borrador» de la web)</span>
      </label>
      <Save state={state} pending={pending}>
        Guardar {legalPages[id].title}
      </Save>
    </form>
  );
}
