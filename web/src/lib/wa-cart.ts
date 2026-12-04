"use client";

import { useSyncExternalStore } from "react";
import { formatCents } from "@/lib/money";
import { siteUrl } from "@/lib/site-url";

// "Mi pedido": the cart icon of the mock-up. It only gathers products in the
// browser (localStorage) and sends them in ONE WhatsApp message; no payment.

export type CartItem = {
  key: string; // product + presentation + grind
  productId: string;
  name: string;
  presentation?: string;
  option?: string;
  priceCents: number | null;
  image: string | null;
  qty: number;
};

const KEY = "jose-pedido";
const EMPTY: CartItem[] = [];
let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

function isItem(x: unknown): x is CartItem {
  if (!x || typeof x !== "object") return false;
  const i = x as Record<string, unknown>;
  return (
    typeof i.key === "string" &&
    typeof i.productId === "string" &&
    typeof i.name === "string" &&
    (i.priceCents === null || typeof i.priceCents === "number") &&
    typeof i.qty === "number" &&
    Number.isFinite(i.qty) &&
    i.qty >= 1
  );
}

function read(): CartItem[] {
  if (cache) return cache;
  try {
    localStorage.removeItem("ja-pedido-v1"); // old prototype key
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(raw) ? raw.filter(isItem) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Private mode or full storage: keep the order in memory for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function addToCart(item: Omit<CartItem, "key" | "qty">, qty = 1) {
  const key = [item.productId, item.presentation, item.option].filter(Boolean).join("|");
  cache = null;
  const items = read();
  const found = items.find((i) => i.key === key);
  write(
    found
      ? items.map((i) => (i.key === key ? { ...i, qty: Math.min(99, i.qty + qty) } : i))
      : [...items, { ...item, key, qty }],
  );
}

export function setQty(key: string, qty: number) {
  cache = null;
  write(read().map((i) => (i.key === key ? { ...i, qty: Math.min(99, Math.max(1, qty)) } : i)));
}

export function removeItem(key: string) {
  cache = null;
  write(read().filter((i) => i.key !== key));
}

export function clearCart() {
  write([]);
}

export function cartTotal(items: CartItem[]) {
  const known = items.filter((i) => i.priceCents !== null);
  return { cents: known.reduce((s, i) => s + (i.priceCents ?? 0) * i.qty, 0), pending: known.length < items.length };
}

export function cartMessage(items: CartItem[], fallbackOrigin: string) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ? siteUrl : fallbackOrigin;
  const { cents, pending } = cartTotal(items);
  const lines = items.map((i) => {
    const name = [i.name, i.presentation].filter(Boolean).join(" · ") + (i.option ? ` (${i.option})` : "");
    const price = i.priceCents === null ? "precio por confirmar" : `${formatCents(i.priceCents)} c/u`;
    return `• ${i.qty} × ${name} — ${price}\n  ${origin}/tienda/${i.productId}`;
  });
  return [
    "¡Hola! Quiero hacer este pedido:",
    ...lines,
    cents ? `Total referencial: ${formatCents(cents)}${pending ? " + productos por cotizar" : ""}` : "Total: por confirmar",
    "¿Me confirman disponibilidad y costo de envío?",
  ].join("\n");
}
