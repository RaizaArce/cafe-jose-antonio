"use client";

import { useEffect } from "react";

// After paying, the page re-renders in place but keeps its scroll position;
// bring the new status into view once the payment form is gone.
export function ScrollToStatus() {
  useEffect(() => {
    document.getElementById("estado")?.scrollIntoView({ block: "start" });
  }, []);
  return null;
}
