/**
 * Hands a finished strip to Futari's album (Futari mode only).
 *
 * The `/booth/` build runs on Futari's own address, so both apps share one Cache
 * Storage. We leave the PNG exactly where Futari's share inbox looks, then open
 * Futari, which takes it once into the album's "New memory" sheet. Nothing goes
 * to a server or into the URL.
 *
 * This is a contract: it MUST match Futari's `src/pwa/shareInbox.ts`
 * (cache `futari-share-v1`, key `/__futari-shared-photo`, headers `content-type`
 * and `x-file-name`, then `/?share=photo`). Change both or neither.
 */
const CACHE = "futari-share-v1";
const KEY = "/__futari-shared-photo";
const OPEN_URL = "/?share=photo";
/** Futari accepts bigger pictures; a strip is ~2–4 MB, so this is plenty of room. */
const MAX_BYTES = 15 * 1024 * 1024;
const FILE_NAME = "purikura strip.png";

/** Puts the strip in Futari's share inbox and opens Futari. Throws if it can't. */
export async function addToFutariAlbum(strip: Blob): Promise<void> {
  if (typeof caches === "undefined") throw new Error("Cache Storage isn't available here");
  if (strip.type !== "image/png") throw new Error(`expected a PNG, got ${strip.type || "?"}`);
  if (strip.size === 0 || strip.size > MAX_BYTES) throw new Error(`strip is ${strip.size} bytes`);

  const file = new File([strip], FILE_NAME, { type: "image/png" });
  await caches.delete(CACHE);
  const cache = await caches.open(CACHE);
  await cache.put(
    KEY,
    new Response(file, {
      headers: { "content-type": file.type, "x-file-name": encodeURIComponent(file.name) },
    }),
  );
  // a full page load: Futari lives outside this app's router
  location.assign(OPEN_URL);
}
