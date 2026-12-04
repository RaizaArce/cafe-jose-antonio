"use client";

import Image from "next/image";
import { createContext, useContext, useState } from "react";
import { minitabletas } from "@/data/site";

// Shares the chosen flavour between the picker and the product photo, so the
// photo always shows the pack the visitor is about to add.
type Ctx = { flavorId: string | null; setFlavorId: (id: string) => void };
const FlavorContext = createContext<Ctx | null>(null);

export function CacaoFlavorProvider({ children }: { children: React.ReactNode }) {
  const [flavorId, setFlavorId] = useState<string | null>(null);
  return <FlavorContext.Provider value={{ flavorId, setFlavorId }}>{children}</FlavorContext.Provider>;
}

export function useCacaoFlavor() {
  const ctx = useContext(FlavorContext);
  if (!ctx) throw new Error("useCacaoFlavor must be used inside <CacaoFlavorProvider>");
  return ctx;
}

export function CacaoPhoto() {
  const { flavorId } = useCacaoFlavor();
  const flavor = minitabletas.flavors.find((f) => f.id === flavorId) ?? minitabletas.flavors[0];
  return (
    <Image
      key={flavor.id}
      src={flavor.image}
      alt={`Minitabletas de chocolate 70 % cacao con ${flavor.flavor.toLowerCase()}, endulzadas con panela, S/ 3.50`}
      fill
      quality={90}
      sizes="(min-width: 1024px) 26rem, 100vw"
      className="animate-[cacao-in_420ms_cubic-bezier(0.16,1,0.3,1)] object-cover"
    />
  );
}
