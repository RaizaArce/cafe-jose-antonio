"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { sendContact, type ContactState } from "@/app/contacto/actions";

const field = "v1-field";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, {});
  const started = useRef(0); // when the form appeared in the browser
  useEffect(() => {
    started.current = Date.now();
  }, []);

  if (state.ok)
    return (
      <p role="status" className="border-l-2 border-dorado py-2 pl-4 text-[1.125rem]">
        ¡Gracias! Recibimos tu mensaje y te responderemos pronto.
      </p>
    );

  return (
    <form
      className="grid gap-5"
      // Submitted by hand so an error keeps what the visitor typed (a form action resets the fields).
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.set("t", String(started.current));
        startTransition(() => action(data));
      }}
    >
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>No llenar <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="text-[0.9375rem] font-semibold">Nombre<input name="name" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "contacto-error" : undefined} required maxLength={80} autoComplete="name" className={field} /></label>
      <label className="text-[0.9375rem] font-semibold">Correo o celular<input name="contact" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "contacto-error" : undefined} required maxLength={120} autoComplete="email" className={field} /></label>
      <label className="text-[0.9375rem] font-semibold">Asunto <span className="font-normal text-cafe-3">(opcional)</span><input name="subject" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "contacto-error" : undefined} maxLength={80} className={field} /></label>
      <label className="text-[0.9375rem] font-semibold">Mensaje<textarea name="body" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "contacto-error" : undefined} required minLength={10} maxLength={2000} rows={5} className={field} /></label>
      <label className="flex items-start gap-2 text-[0.875rem] text-cafe-3">
        <input type="checkbox" name="privacy" required className="mt-1 h-4 w-4 shrink-0" />
        <span>
          Acepto que usen mis datos solo para responder este mensaje, según la Ley N.° 29733 de Protección de Datos
          Personales. Puedo pedir que se eliminen escribiendo por WhatsApp.
        </span>
      </label>
      {state.error && <p id="contacto-error" role="alert" className="font-medium text-agotado">{state.error}</p>}
      <button type="submit" disabled={pending} className="v1-btn v1-btn-cafe w-full justify-center sm:w-fit disabled:opacity-60">
        {pending ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
