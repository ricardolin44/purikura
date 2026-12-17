/**
 * Where this build is served from, set at build time by `BASE` (see vite.config.ts).
 *
 * - `/`       purikura's own address (the normal build).
 * - `/booth/` inside Futari: Futari's address rewrites `/booth/*` to a second purikura
 *             build, so the booth runs on Futari's own origin ("Futari mode").
 *
 * This lives apart from `config.ts` because vite.config.ts imports config.ts, and
 * `import.meta.env` doesn't exist while the Vite config itself is loading.
 */
export const BASE_URL: string = import.meta.env.BASE_URL;

/** react-router wants the base without its trailing slash ("/booth", or "/"). */
export const ROUTER_BASENAME = BASE_URL.replace(/\/+$/, "") || "/";

/**
 * Futari mode: a build-time switch (the `/booth/` build), never a URL parameter.
 * It shows "add to our album", the back-to-Futari bar, skips the landing page, and
 * turns off purikura's own service worker so it can't compete with Futari's.
 */
export const FUTARI_MODE = BASE_URL === "/booth/";

/** A file in `public/` (e.g. "/decorations/heart.png") as a URL that works under any base. */
export function assetUrl(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path; // data:, http(s):, relative
  return BASE_URL + path.slice(1);
}
