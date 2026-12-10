import { panelAppMeta, panelViewport } from "@/lib/panel-meta";
import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { ...panelAppMeta, title: "Ingresar · Panel José Antonio" };
export const viewport = panelViewport;

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-night px-4 py-10">
      <div className="sheet w-full max-w-[24rem] bg-paper px-6 py-8">
        <span className="relative block h-14 w-14 overflow-hidden border-2 border-ink bg-yellow">
          <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" />
        </span>
        <h1 className="mt-5 font-display text-[2rem] font-bold leading-none">Panel de la tienda</h1>
        <p className="mt-2 text-ink-soft">Ingresa con tu usuario.</p>
        <LoginForm />
      </div>
    </main>
  );
}
