"use client";

import { buyMessage, whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "./icons";

// "Comprar por WhatsApp" (spec 4.3). The link back is built on click so it
// always points at the address the visitor is browsing.
export function BuyButton({
  product,
  presentation,
  priceCents,
  path,
  className = "v1-btn v1-btn-wa",
  children,
}: {
  product: string;
  presentation?: string;
  priceCents: number | null;
  path: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const text = buyMessage({ product, presentation, priceCents, quantity: 1, url: `${window.location.origin}${path}` });
        window.open(whatsappLink(text), "_blank", "noopener");
      }}
    >
      <IconWhatsApp className="h-5 w-5 shrink-0" />
      {children ?? (priceCents === null ? "Consultar por WhatsApp" : "Comprar por WhatsApp")}
    </button>
  );
}
