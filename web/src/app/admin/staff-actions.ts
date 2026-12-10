"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireStaff, startAdminSession } from "@/lib/admin-auth";
import { createStaff, findActiveStaff, otherActiveSupers, passwordIsCorrect, setPassword, updateStaff } from "@/lib/staff";

export type StaffState = { error?: string; saved?: boolean };

const role = z.enum(["super", "admin", "vendedor"]);
const password = z.string().min(8, "La contraseña necesita al menos 8 caracteres.").max(100);
const name = z.string().trim().min(2, "Escribe el nombre.").max(60);

function firstError(e: z.ZodError) {
  return e.issues[0]?.message ?? "Revisa los datos.";
}

export async function createUser(_prev: StaffState, form: FormData): Promise<StaffState> {
  await requireStaff(["super"]);
  const parsed = z
    .object({
      name,
      username: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9._-]{3,30}$/, "Usuario: 3 a 30 letras, números, punto, guion o guion bajo, sin espacios."),
      role,
      password,
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const r = await createStaff(parsed.data);
  if (r.error) return r;
  refresh();
  return { saved: true };
}

export async function editUser(id: string, _prev: StaffState, form: FormData): Promise<StaffState> {
  await requireStaff(["super"]);
  const parsed = z.object({ name, role }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const active = form.get("active") === "on";
  if ((parsed.data.role !== "super" || !active) && (await otherActiveSupers(id)) === 0) {
    return { error: "Debe quedar al menos un superusuario activo." };
  }
  await updateStaff(id, { ...parsed.data, active, canVerifyPayments: form.get("canVerify") === "on" });
  refresh();
  return { saved: true };
}

export async function resetUserPassword(id: string, _prev: StaffState, form: FormData): Promise<StaffState> {
  await requireStaff(["super"]);
  const parsed = password.safeParse(form.get("password"));
  if (!parsed.success) return { error: firstError(parsed.error) };
  await setPassword(id, parsed.data);
  refresh();
  return { saved: true };
}

export async function changeOwnPassword(_prev: StaffState, form: FormData): Promise<StaffState> {
  const me = await requireStaff();
  if (!(await passwordIsCorrect(me.id, String(form.get("current") ?? "")))) {
    return { error: "La contraseña actual no es correcta." };
  }
  const parsed = password.safeParse(form.get("password"));
  if (!parsed.success) return { error: firstError(parsed.error) };
  if (parsed.data !== form.get("confirm")) return { error: "Las contraseñas nuevas no coinciden." };
  await setPassword(me.id, parsed.data);
  // The new password ends other sessions; keep this one open.
  const fresh = await findActiveStaff(me.id);
  if (fresh) await startAdminSession(fresh);
  refresh();
  return { saved: true };
}
