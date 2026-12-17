import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { BRAND_NAME } from "./src/lib/config";

/** "booth", "/booth" or "/booth/" → "/booth/"; empty → "/". */
function normalizeBase(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

export default defineConfig(({ mode }) => {
  // BASE=/booth/ builds the copy Futari serves at /booth/ (see README → "Inside Futari").
  // On Git Bash, run it with MSYS_NO_PATHCONV=1 or the shell rewrites /booth/ into a path.
  const base = normalizeBase(loadEnv(mode, ".", "").BASE);
  const futariMode = base === "/booth/";

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        // Inside Futari, Futari's own worker owns the origin: no purikura worker or manifest.
        disable: futariMode,
        registerType: "autoUpdate",
        includeAssets: ["icons/favicon.svg"],
        manifest: {
          name: BRAND_NAME,
          short_name: "purikura",
          description:
            "a cute photobooth for couples — snap a strip, style it, print it.",
          theme_color: "#FAF7F2",
          background_color: "#FAF7F2",
          display: "standalone",
          icons: [
            { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
            {
              src: "icons/maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,svg,png,woff2,woff}"],
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        },
      }),
    ],
  };
});
