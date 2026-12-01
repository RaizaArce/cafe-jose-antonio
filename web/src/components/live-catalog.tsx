"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { formatCents, toCents } from "@/lib/money";

// Price and stock as set in the admin panel. Until the request returns,
// components show the catalogue price they were built with.

type Live = Record<string, { priceCents: number; available: boolean }>;

const LiveCatalogContext = createContext<Live | null>(null);

export function LiveCatalogProvider({ children }: { children: React.ReactNode }) {
  const [live, setLive] = useState<Live | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalogo", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { products: { id: string; priceCents: number; available: boolean }[] } | null) => {
        if (!cancelled && data) setLive(Object.fromEntries(data.products.map((p) => [p.id, p])));
      })
      .catch(() => {
        // Offline or server down: keep the built-in prices.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <LiveCatalogContext.Provider value={live}>{children}</LiveCatalogContext.Provider>;
}

/** Current price (soles) and availability of a product, falling back to the built-in price. */
export function useLiveProduct(id: string, fallbackSoles: number) {
  const live = useContext(LiveCatalogContext)?.[id];
  return {
    price: live ? live.priceCents / 100 : fallbackSoles,
    available: live ? live.available : true,
  };
}

export function useLiveCatalog() {
  return useContext(LiveCatalogContext);
}

export function LivePrice({ id, fallback }: { id: string; fallback: number }) {
  const { price } = useLiveProduct(id, fallback);
  return <>{formatCents(toCents(price))}</>;
}

/** Lowest current price among products, for "Desde S/ …" lines. */
export function LiveFromPrice({ items }: { items: { id: string; price: number }[] }) {
  const live = useLiveCatalog();
  const prices = items
    .filter((i) => !live || live[i.id]?.available !== false)
    .map((i) => live?.[i.id]?.priceCents ?? toCents(i.price));
  return <>{formatCents(Math.min(...(prices.length ? prices : items.map((i) => toCents(i.price)))))}</>;
}
