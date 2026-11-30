import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    instantInsights: {
      // This app is deliberately 100% client-rendered (IndexedDB/Dexie only):
      // every page is gated behind <ClientOnly>, so page segments are never
      // rendered in the server prerender pass and instant-navigation
      // validation can't apply. `instant = false` can't be exported from
      // "use client" pages, so opt the whole app out (validation then only
      // runs on segments that explicitly export `instant`).
      validationLevel: "manual-warning",
    },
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
