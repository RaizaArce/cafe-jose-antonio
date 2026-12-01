"use client";

import { useSyncExternalStore } from "react";

// A minute-resolution clock shared by every component that shows the shop's
// open/closed state. The server snapshot is null so prerendered HTML never
// bakes in a time.
const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
};
const getSnapshot = () => Math.floor(Date.now() / 60_000);
const getServerSnapshot = () => -1;

export function useMinute(): Date | null {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return minute < 0 ? null : new Date(minute * 60_000);
}
