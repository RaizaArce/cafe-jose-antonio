"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Remembers the chosen size, lets the user switch it, and opens the print dialog. */
export function AutoPrint({ format, options }: { format: string; options: { value: string; label: string }[] }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    // No size in the link: use the last one chosen on this device.
    const saved = localStorage.getItem("ticket-format");
    if (!params.get("f") && saved && saved !== format && options.some((o) => o.value === saved)) {
      change(saved);
      return;
    }
    const t = setTimeout(() => window.print(), 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format]);

  function change(value: string) {
    localStorage.setItem("ticket-format", value);
    const q = new URLSearchParams(params.toString());
    q.set("f", value);
    router.replace(`${path}?${q}`);
  }

  return (
    <div className="no-print mx-auto mt-6 flex max-w-[34rem] flex-wrap items-end justify-center gap-3 font-sans text-[15px]">
      <label className="flex flex-col">
        <span className="text-[13px]">Tamaño de impresión</span>
        <select value={format} onChange={(e) => change(e.target.value)} className="min-h-11 border-2 border-black bg-white px-2">
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={() => window.print()} className="min-h-11 border-2 border-black bg-black px-5 font-bold text-white">
        Imprimir
      </button>
      <button type="button" onClick={() => window.close()} className="min-h-11 border-2 border-black/30 px-4">
        Cerrar
      </button>
    </div>
  );
}
