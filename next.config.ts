import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// cacheComponents and partialPrefetching (create-next-app defaults) are left
// off: the Cloudflare Workers runtime hangs on them with OpenNext today.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // Lesson figures, read as text so they can be inlined
      // (lib/content/figures.ts).
      "*.svg": { condition: { query: "?raw" }, type: "text" },
    },
  },
};

export default nextConfig;

// Gives `next dev` access to Cloudflare bindings (env vars, later KV/R2).
initOpenNextCloudflareForDev();
