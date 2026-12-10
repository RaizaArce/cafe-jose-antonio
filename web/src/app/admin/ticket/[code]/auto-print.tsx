"use client";

import { useEffect } from "react";

/** Opens the print dialog once the ticket is on screen. */
export function AutoPrint() {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, []);
  return (
    <p className="no-print mx-auto mt-6 flex max-w-[30rem] flex-wrap justify-center gap-3 font-sans text-[14px]">
      <button type="button" onClick={() => window.print()} className="border-2 border-black px-4 py-2 font-bold">
        Imprimir
      </button>
      <button type="button" onClick={() => window.close()} className="border-2 border-black/30 px-4 py-2">
        Cerrar
      </button>
    </p>
  );
}
