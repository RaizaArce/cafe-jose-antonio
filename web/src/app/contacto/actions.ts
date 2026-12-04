"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { hashIp, MAX_PER_HOUR, recentFrom, saveMessage } from "@/lib/messages";

export type ContactState = { ok?: boolean; error?: string };

const MIN_SECONDS = 4; // a person takes longer than this to fill the form

const schema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(80),
  contact: z
    .string()
    .trim()
    .max(120)
    .refine((v) => z.email().safeParse(v).success || /^\+?[\d\s-]{9,15}$/.test(v), "Escribe un correo o un celular válido."),
  subject: z.string().trim().max(80).optional(),
  body: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres).").max(2000),
  privacy: z.literal("on", { error: "Debes aceptar el aviso de privacidad." }),
});

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field.
  if (String(form.get("website") ?? "")) return { ok: true };
  const started = Number(form.get("t") ?? 0);
  if (!started || Date.now() - started < MIN_SECONDS * 1000) return { error: "Espera unos segundos y vuelve a enviar." };

  const parsed = schema.safeParse({
    name: form.get("name"),
    contact: form.get("contact"),
    subject: form.get("subject") || undefined,
    body: form.get("body"),
    privacy: form.get("privacy"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };

  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ipHash = hashIp(ip);
  if ((await recentFrom(ipHash)) >= MAX_PER_HOUR) return { error: "Recibimos varios mensajes tuyos. Inténtalo más tarde o escríbenos por WhatsApp." };

  const { name, contact, subject, body } = parsed.data;
  await saveMessage({ name, contact, subject: subject ?? null, body, ipHash });
  return { ok: true };
}
