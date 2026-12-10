"use client";

import { useActionState } from "react";
import { changeOwnPassword, createUser, editUser, resetUserPassword, type StaffState } from "../staff-actions";

const input = "min-h-11 w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none focus:border-orange";
const btn =
  "min-h-11 border-2 border-ink px-4 font-display text-[0.85rem] font-medium uppercase tracking-[0.12em] text-ink hover:bg-ink hover:text-paper disabled:opacity-60";
const label = "field-label block";

const ROLES = [
  { value: "vendedor", label: "Vendedor" },
  { value: "admin", label: "Administrador" },
  { value: "super", label: "Superusuario" },
];

function Status({ state, pending, ok = "Guardado" }: { state: StaffState; pending: boolean; ok?: string }) {
  return (
    <span role="status" className={`text-[0.9rem] ${state.error ? "text-gourmet" : "text-ink-soft"}`}>
      {pending ? "Guardando…" : state.error ? state.error : state.saved ? ok : ""}
    </span>
  );
}

function RoleSelect({ value, id }: { value?: string; id: string }) {
  return (
    <select id={id} name="role" defaultValue={value ?? "vendedor"} className={input}>
      {ROLES.map((r) => (
        <option key={r.value} value={r.value}>
          {r.label}
        </option>
      ))}
    </select>
  );
}

export function NewUserForm() {
  const [state, action, pending] = useActionState<StaffState, FormData>(createUser, {});
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <label>
        <span className={label}>Nombre</span>
        <input name="name" required className={input} autoComplete="off" />
      </label>
      <label>
        <span className={label}>Usuario (para ingresar)</span>
        <input name="username" required className={input} autoComplete="off" autoCapitalize="none" spellCheck={false} />
      </label>
      <div>
        <label htmlFor="new-role" className={label}>
          Rol
        </label>
        <RoleSelect id="new-role" />
      </div>
      <label>
        <span className={label}>Contraseña inicial (mín. 8)</span>
        <input name="password" type="text" required minLength={8} className={input} autoComplete="off" />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className={btn} disabled={pending}>
          Crear usuario
        </button>
        <Status state={state} pending={pending} ok="Usuario creado" />
      </div>
    </form>
  );
}

export function UserRow({ u, isMe }: { u: { id: string; name: string; username: string; role: string; active: boolean; canVerify: boolean; lastLogin: string }; isMe: boolean }) {
  const [state, action, pending] = useActionState<StaffState, FormData>(editUser.bind(null, u.id), {});
  const [pwState, pwAction, pwPending] = useActionState<StaffState, FormData>(resetUserPassword.bind(null, u.id), {});
  return (
    <div className="rule-b py-4">
      <p className="text-[0.9rem] text-ink-soft">
        <strong className="text-ink">@{u.username}</strong>
        {isMe && " · tú"} · último ingreso: {u.lastLogin}
      </p>
      <form action={action} className="mt-2 grid items-end gap-x-4 gap-y-2 sm:grid-cols-[1fr_12rem_auto_auto_auto]">
        <label>
          <span className={label}>Nombre</span>
          <input name="name" defaultValue={u.name} required className={input} />
        </label>
        <div>
          <label htmlFor={`role-${u.id}`} className={label}>
            Rol
          </label>
          <RoleSelect id={`role-${u.id}`} value={u.role} />
        </div>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={u.active} className="h-4 w-4 accent-[var(--roast)]" />
          Activo
        </label>
        <label className="flex min-h-11 items-center gap-2" title="Los administradores siempre pueden">
          <input type="checkbox" name="canVerify" defaultChecked={u.canVerify} className="h-4 w-4 accent-[var(--roast)]" />
          Verifica pagos
        </label>
        <button className={btn} disabled={pending}>
          Guardar
        </button>
        <span className="sm:col-span-5">
          <Status state={state} pending={pending} />
        </span>
      </form>
      {!isMe && (
        <form action={pwAction} className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-2">
          <label className="min-w-[14rem] flex-1">
            <span className={label}>Nueva contraseña</span>
            <input name="password" type="text" minLength={8} required className={input} autoComplete="off" />
          </label>
          <button className={btn} disabled={pwPending}>
            Cambiar contraseña
          </button>
          <Status state={pwState} pending={pwPending} ok="Contraseña cambiada" />
        </form>
      )}
    </div>
  );
}

export function OwnPasswordForm() {
  const [state, action, pending] = useActionState<StaffState, FormData>(changeOwnPassword, {});
  return (
    <form action={action} className="grid max-w-[28rem] gap-4">
      <label>
        <span className={label}>Contraseña actual</span>
        <input name="current" type="password" required className={input} autoComplete="current-password" />
      </label>
      <label>
        <span className={label}>Nueva contraseña (mín. 8)</span>
        <input name="password" type="password" required minLength={8} className={input} autoComplete="new-password" />
      </label>
      <label>
        <span className={label}>Repite la nueva contraseña</span>
        <input name="confirm" type="password" required minLength={8} className={input} autoComplete="new-password" />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button className={btn} disabled={pending}>
          Cambiar contraseña
        </button>
        <Status state={state} pending={pending} ok="Contraseña cambiada" />
      </div>
    </form>
  );
}
