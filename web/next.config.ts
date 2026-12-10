import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Self-contained build for the cPanel server (1 GB RAM: we build on a PC
  // and upload .next/standalone). See scripts/empaquetar.mjs.
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  // PGlite loads its WebAssembly and data files from node_modules at runtime.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  experimental: {
    // Vouchers and product photos (up to 10 phone photos per upload).
    serverActions: { bodySizeLimit: "40mb" },
  },
  images: {
    // Brand photography ships sharper than the default single 75 quality.
    qualities: [75, 85, 92],
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
