import type { MetadataRoute } from "next";

import { APP_COLORS } from "@/lib/theme/app-colors";

/**
 * The web app manifest, served at /manifest.webmanifest. It lets the
 * learner add Papatya to the home screen, where it opens full screen with its
 * own icon, like an installed app.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Papatya",
    short_name: "Papatya",
    description: "Learn, review and keep your streak glowing.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: APP_COLORS.light,
    theme_color: APP_COLORS.light,
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
