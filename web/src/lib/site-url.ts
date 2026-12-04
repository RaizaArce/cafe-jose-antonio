// Public base URL. Set NEXT_PUBLIC_SITE_URL when the domain is defined (spec 7).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
