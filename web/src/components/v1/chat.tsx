"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconRobot, IconWhatsApp } from "./icons";

type Line = { from: "visitor" | "assistant" | "error"; text: string };

const HELLO = "¡Hola! Soy el asistente virtual de Café y Cacao José Antonio. ¿Qué te gustaría saber?";
const IDEAS = ["¿Qué cafés tienen y cuánto cuestan?", "¿Cómo preparo café en V60?", "¿Hacen envíos a provincia?"];
const OFFLINE = "No hay conexión. Revisa tu internet e inténtalo de nuevo.";

// The assistant writes product and article addresses as plain paths; only
// those two become links, nothing else it writes is clickable.
function Text({ children }: { children: string }) {
  return children
    .replaceAll("**", "")
    .split(/(\/(?:tienda|cultura)\/[a-z0-9-]+)/)
    .map((part, i) =>
      i % 2 ? (
        <Link key={i} href={part} className="font-semibold text-cafe underline decoration-dorado decoration-2 underline-offset-4">
          {part.startsWith("/tienda") ? "Ver producto" : "Leer artículo"}
        </Link>
      ) : (
        part
      ),
    );
}

export function Chat({ whatsapp, maxLength }: { whatsapp: string; maxLength: number }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const session = useRef<string | undefined>(undefined);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [lines, waiting]);

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || waiting) return;
    setDraft("");
    setWaiting(true);
    setLines((l) => [...l, { from: "visitor", text }]);
    let reply: Line;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: text, sesion: session.current }),
      });
      const data = (await res.json()) as { sesion?: string; respuesta?: string; error?: string };
      if (data.sesion) session.current = data.sesion;
      reply = data.respuesta ? { from: "assistant", text: data.respuesta } : { from: "error", text: data.error ?? OFFLINE };
    } catch {
      reply = { from: "error", text: OFFLINE };
    }
    setLines((l) => [...l, reply]);
    setWaiting(false);
  }

  const bubble = "max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]";
  return (
    <section aria-label="Chat con el asistente" className="flex h-[32rem] max-h-[80dvh] min-w-0 flex-col overflow-hidden rounded-2xl bg-white text-cafe shadow-[0_16px_40px_-20px_rgb(0_0_0/0.6)]">
      <header className="flex items-center gap-3 border-b border-kraft px-4 py-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-marca text-crema"><IconRobot className="h-6 w-6" /></span>
        <div className="min-w-0">
          <h3 className="font-semibold leading-tight">Asistente virtual</h3>
          <p className="text-[0.8125rem] text-cafe-3">Responde con inteligencia artificial</p>
        </div>
      </header>

      <div ref={log} role="log" aria-live="polite" tabIndex={0} aria-label="Conversación" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-crema p-4">
        <p className={`${bubble} rounded-bl-md bg-white shadow-sm`}>{HELLO}</p>
        {lines.length === 0 && (
          <ul aria-label="Preguntas sugeridas" className="flex flex-col items-start gap-2 pt-1">
            {IDEAS.map((q) => (
              <li key={q}>
                <button type="button" onClick={() => send(q)} className="min-h-11 cursor-pointer rounded-full border border-kraft bg-white px-4 py-2 text-left text-[0.875rem] font-semibold text-cafe-2 transition-colors hover:border-cafe-3 hover:text-cafe">{q}</button>
              </li>
            ))}
          </ul>
        )}
        {lines.map((l, i) => (
          <div key={i} className={l.from === "visitor" ? "flex justify-end" : ""}>
            <div className={`${bubble} ${l.from === "visitor" ? "rounded-br-md bg-marca text-crema" : "w-fit rounded-bl-md bg-white shadow-sm"}`}>
              <span className="sr-only">{l.from === "visitor" ? "Tú: " : "Asistente: "}</span>
              {l.from === "visitor" ? l.text : <Text>{l.text}</Text>}
              {l.from === "error" && (
                <a href={whatsapp} target="_blank" rel="noopener" className="v1-btn v1-btn-wa v1-btn-sm mt-3 flex w-fit"><IconWhatsApp className="h-4 w-4" /> Escribir por WhatsApp</a>
              )}
            </div>
          </div>
        ))}
        {waiting && <p className={`${bubble} w-fit animate-pulse rounded-bl-md bg-white text-cafe-3 shadow-sm motion-reduce:animate-none`}>Escribiendo…</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
        className="flex gap-2 border-t border-kraft p-3"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={maxLength}
          aria-label="Escribe tu mensaje"
          placeholder="Escribe tu mensaje…"
          autoComplete="off"
          enterKeyHint="send"
          className="v1-field mt-0 min-w-0 flex-1"
        />
        <button type="submit" disabled={waiting || !draft.trim()} className="v1-btn v1-btn-cafe px-5 disabled:cursor-not-allowed disabled:opacity-50">Enviar</button>
      </form>
      <p className="px-4 pb-3 text-[0.75rem] leading-snug text-cafe-3">Puede equivocarse: confirma precios y stock por WhatsApp. No escribas datos personales.</p>
    </section>
  );
}
