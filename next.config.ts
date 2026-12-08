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
// The Workers AI binding (Ask Papatya) only works remotely, which needs a
// Cloudflare login, so it is opt-in: CLOUDFLARE_REMOTE_BINDINGS=on after
// `npx wrangler login`. Builds and CI never reach Cloudflare from here.
initOpenNextCloudflareForDev({
  remoteBindings: process.env.CLOUDFLARE_REMOTE_BINDINGS === "on",
});
