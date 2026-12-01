"use client";

import { useActionState, useState, useTransition } from "react";
import { Field } from "@/components/field";
import { formatCents } from "@/lib/money";
import { walletAccount } from "@/lib/order-labels";
import { payWithCard, payWithWallet, type PayState } from "../actions";

type Method = "yape" | "plin" | "tarjeta";

const tabs: { id: Method; label: string }[] = [
  { id: "yape", label: "Yape" },
  { id: "plin", label: "Plin" },
  { id: "tarjeta", label: "Tarjeta" },
];

export function PaymentPanel({ code, token, totalCents }: { code: string; token: string; totalCents: number }) {
  const [method, setMethod] = useState<Method>("yape");

  return (
    <section aria-labelledby="pago-titulo" className="sheet">
      <div className="rule-b px-5 pt-5 sm:px-8">
        <h2 id="pago-titulo" className="font-display text-[1.5rem] font-bold leading-none">
          Paga tu pedido
        </h2>
        <div role="tablist" aria-label="Forma de pago" className="mt-4 flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={method === t.id}
              aria-controls="pago-panel"
              onClick={() => setMethod(t.id)}
              className="min-h-11 border-2 border-b-0 border-transparent px-4 font-display text-[1rem] font-medium uppercase tracking-[0.1em] text-ink-soft hover:text-ink aria-selected:border-ink aria-selected:bg-paper-deep aria-selected:text-ink"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div id="pago-panel" role="tabpanel" aria-labelledby={`tab-${method}`} className="px-5 py-6 sm:px-8">
        {method === "tarjeta" ? (
          <CardPay code={code} token={token} totalCents={totalCents} />
        ) : (
          <WalletPay key={method} method={method} code={code} token={token} totalCents={totalCents} />
        )}
      </div>
    </section>
  );
}

function WalletPay({ method, code, token, totalCents }: { method: "yape" | "plin"; code: string; token: string; totalCents: number }) {
  const [state, formAction, pending] = useActionState<PayState, FormData>(payWithWallet.bind(null, code, token), {});
  const [voucher, setVoucher] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [, startTransition] = useTransition();
  const name = method === "yape" ? "Yape" : "Plin";

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("Elige una imagen: la captura de pantalla de tu pago.");
      return;
    }
    setProcessing(true);
    const small = await shrink(file);
    setProcessing(false);
    setVoucher(small);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(small);
    });
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!voucher) {
      setFileError("Adjunta la captura de tu pago.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.set("method", method);
    fd.set("voucher", voucher);
    startTransition(() => formAction(fd));
  }

  return (
    <form onSubmit={submit} noValidate>
      <ol className="space-y-4 text-[1.05rem]">
        <li>
          <span className="field-label">1 · Yapea o plinea el monto exacto</span>
          <div className="mt-2 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1 border-2 border-ink bg-paper-deep px-4 py-3">
            <span className="text-ink-soft">Monto</span>
            <span className="tabular font-display text-[1.6rem] font-bold">{formatCents(totalCents)}</span>
            <span className="text-ink-soft">Número</span>
            <span className="tabular font-display text-[1.3rem] font-bold">{walletAccount.number}</span>
            <span className="text-ink-soft">A nombre de</span>
            <span>{walletAccount.holder}</span>
          </div>
          <p className="mt-1 text-[0.92rem] text-ink-soft">En el mensaje del pago escribe tu número de pedido: {code}.</p>
        </li>
        <li>
          <span className="field-label">2 · Sube la captura del pago</span>
          <label className="mt-2 flex min-h-24 cursor-pointer items-center gap-4 border-2 border-dashed border-ink/60 px-4 py-3 hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Vista previa del comprobante" className="h-20 w-auto border border-ink/40" />
            ) : (
              <svg aria-hidden viewBox="0 0 32 32" className="h-8 w-8 shrink-0 text-ink-soft">
                <path d="M16 22 C15.8 16 16.2 11 16 6 M10 11 C12.4 9.4 14 7.6 16 6 C18 7.6 19.6 9.4 22 11 M6 20 C6 23 6 25 6.4 26 C13 26.4 19 25.6 26 26 C26.2 24 26 22 26 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
              </svg>
            )}
            <span>
              <span className="block font-medium">
                {processing ? "Preparando imagen…" : voucher ? "Cambiar imagen" : `Elegir captura de ${name}`}
              </span>
              <span className="block text-[0.92rem] text-ink-soft">JPG o PNG, desde tu galería</span>
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={onFile}
              aria-invalid={!!fileError}
              aria-describedby={fileError ? "voucher-error" : undefined}
              className="sr-only"
            />
          </label>
          {fileError && (
            <p id="voucher-error" className="mt-1 text-[0.95rem] text-gourmet">
              {fileError}
            </p>
          )}
        </li>
        <li>
          <Field
            label="3 · Número de operación (opcional)"
            name="operation"
            inputMode="numeric"
            autoComplete="off"
            hint={`Aparece en el detalle del pago en ${name}. Nos ayuda a confirmarlo más rápido.`}
          />
        </li>
      </ol>

      {state.error && (
        <p role="alert" className="mt-4 text-[0.98rem] text-gourmet">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || processing}
        className="mt-6 min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {pending ? "Enviando…" : "Enviar comprobante"}
      </button>
      <p className="mt-2 text-[0.92rem] text-ink-soft">
        La tienda revisa los comprobantes de lunes a sábado en horario de atención y te avisa por WhatsApp.
      </p>
    </form>
  );
}

function CardPay({ code, token, totalCents }: { code: string; token: string; totalCents: number }) {
  const [state, formAction, pending] = useActionState<PayState>(() => payWithCard(code, token), {});
  return (
    <form action={formAction}>
      <p className="text-[1.05rem]">
        Paga <strong className="tabular">{formatCents(totalCents)}</strong> con tarjeta de crédito o débito. El pago se confirma al
        instante y tu pedido pasa directo a preparación.
      </p>
      <p className="mt-3 border-l-4 border-orange pl-3 text-[0.95rem] text-ink-soft">
        Prototipo: esta es una pasarela de prueba. No se te pedirá ni cobrará una tarjeta real.
      </p>
      {state.error && (
        <p role="alert" className="mt-4 text-[0.98rem] text-gourmet">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 min-h-12 w-full border-2 border-ink bg-ink font-display text-[1rem] font-medium uppercase tracking-[0.12em] text-paper hover:bg-roast disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {pending ? "Abriendo pasarela…" : "Pagar con tarjeta"}
      </button>
    </form>
  );
}

// Phone screenshots are often 3–8 MB; send at most 1600 px as JPEG.
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], "comprobante.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}
