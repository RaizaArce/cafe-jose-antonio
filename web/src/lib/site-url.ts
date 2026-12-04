// Public base URL. Set NEXT_PUBLIC_SITE_URL when the domain is defined (spec 7).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

if (typeof window === "undefined" && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build" && !process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn("NEXT_PUBLIC_SITE_URL no está definida: se usa http://localhost:3000 en enlaces y metadatos.");
}
