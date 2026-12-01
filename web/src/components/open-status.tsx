"use client";

import { useMinute } from "@/lib/clock";
import { openState } from "@/lib/hours";

// Computed in the browser so the badge reflects the visitor's moment,
// not the moment the page was prerendered.
export function OpenStatus({ tone = "paper" }: { tone?: "paper" | "night" }) {
  const now = useMinute();
  const state = now ? openState(now) : null;
  const text = tone === "night" ? "text-paper" : "text-ink";

  return (
    <p className={`flex items-center gap-2.5 font-display text-[0.95rem] font-medium uppercase tracking-[0.1em] ${text}`}>
      <span
        aria-hidden
        className={`inline-block h-2.5 w-2.5 rounded-full ${
          state === null ? "bg-sand" : state.open ? "bg-[#3f8f3a]" : "bg-gourmet"
        }`}
      />
      <span aria-live="polite">{state ? state.label : "Lun a sáb · 8:00–13:00 y 15:00–20:00"}</span>
    </p>
  );
}

export function useToday() {
  const now = useMinute();
  return now ? openState(now).day : null;
}
