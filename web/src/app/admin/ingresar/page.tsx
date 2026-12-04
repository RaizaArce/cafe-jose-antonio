import { features } from "@/lib/features";
import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Ingresar · Panel José Antonio",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-night px-4 py-10">
      <div className="sheet w-full max-w-[24rem] bg-paper px-6 py-8">
        <span className="relative block h-14 w-14 overflow-hidden border-2 border-ink bg-yellow">
          <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-cover" />
        </span>
        <h1 className="mt-5 font-display text-[2rem] font-bold leading-none">Panel de la tienda</h1>
        <p className="mt-2 text-ink-soft">{features.shop ? "Pedidos, pagos y despachos." : "Productos, precios y disponibilidad."}</p>
        <LoginForm />
      </div>
    </main>
  );
}
