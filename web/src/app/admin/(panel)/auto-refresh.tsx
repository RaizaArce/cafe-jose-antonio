"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Keeps the order list current while the panel stays open on the shop's
// computer: new orders and payments show up without reloading.
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
