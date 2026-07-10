# purikura ♡

A cute photobooth / purikura web app for couples — snap a photo strip (solo, or
together over the internet in a later phase), style it with themes and filters,
and download a print-ready strip.

## Stack

React 18 + TypeScript + Vite · Tailwind CSS 4 · Framer Motion · Zustand ·
React Router · Canvas 2D · jsPDF · vite-plugin-pwa

## Getting started

```bash
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build locally
npm run icons    # regenerate PWA icons (only needed if brand colors change)
```

The camera requires a **secure context**: `localhost` works out of the box;
any other host needs HTTPS.

## Project structure

```
src/
├─ routes/        # Landing, Booth (solo), Room (together — Phase 2), Result
├─ components/    # PillButton, MiniStrip, theme cards, countdown, …
├─ features/
│  ├─ capture/    # getUserMedia, countdown, shot sequence
│  └─ compose/    # canvas strip compositor, filters, grain, PNG/PDF export
├─ data/
│  ├─ templates/  # one file per theme — auto-registered
│  └─ filters/    # one file per filter — auto-registered
├─ store/         # Zustand stores
├─ lib/           # types, config constants (BRAND_NAME etc.), validation
└─ styles/        # Tailwind theme tokens
```

## Adding a theme or filter

Both are data-driven — drop in a config file and it appears in the UI
automatically. No core code changes.

**New theme:** create `src/data/templates/my-theme.ts` that default-exports a
`Template` (see [`src/lib/types.ts`](src/lib/types.ts)). Copy
[`pink-classic.ts`](src/data/templates/pink-classic.ts) and change the colors.
Optional `decorations` place sticker PNGs (put them in `public/decorations/`)
at relative positions on the strip. Configs are validated at load — a broken
file throws a readable error instead of rendering garbage.

**New filter:** create `src/data/filters/my-filter.ts` that default-exports a
`Filter`: a canvas `ctx.filter` CSS string plus optional `grain` and
`vignette` (0..1). Copy [`film.ts`](src/data/filters/film.ts).

Picker order is controlled by the optional `sortOrder` field (lower = first).

## Together mode (for long-distance couples)

1. One person clicks **take photos together → open a new room** → gets a
   5-letter room code and an invite link.
2. The other opens the invite link — or clicks **take photos together**,
   types the code, and hits **join their room**. Webcams connect peer-to-peer
   (WebRTC via PeerJS) and appear side by side in one frame.
3. Theme choice is shared; either person starts the synced countdown. At each
   flash both clients capture their half and trade frames over the data
   channel, so **every photo holds both of you** — and both downloads are
   identical (host on the left). Filters stay per-person.
4. Retakes (one slot or all) run on both screens. If the connection drops,
   captured shots are kept and the room can be rejoined.
5. On the finale, pick a filter for the strip — it **bakes in** when you save
   or move on. **take another set** bakes your chosen filter into the strip,
   saves it to the room's gallery, and sends you both back to the theme picker
   for a fresh one. Every strip from the session shows as a rail on the finale;
   tap one to reopen it in a lightweight viewer with save options (the filter
   is already baked, so no re-picking). **save all** exports every strip from
   the session — the baked ones plus the current one — as a single multi-page
   PDF. The gallery lives only in memory for that room session; nothing is
   uploaded.

No backend: the room code *is* the host's peer id, and signaling uses the
free PeerJS cloud. To self-host signaling instead, run the tiny server in
[`server/`](server/index.mjs) and set `VITE_PEER_HOST` (see comments there).

## Export formats

- **PNG** — 600×1800 px (2×6 in at 300 DPI)
- **PDF · strip** — a single 2×6 in page
- **PDF · sheet** — a 4×6 in page with the strip twice, side by side, with a
  dashed cut line (standard photo-paper size)

## PWA / offline

The app is an installable PWA. Everything — app shell, fonts, and even the
PDF library — is precached by the service worker, so **solo mode works fully
offline** after the first visit. Note that service worker caching only runs
on the production build (`npm run build && npm run preview`), not the dev
server.

## Deployment / sharing with other people

The camera only works on `localhost` or **HTTPS**, so "just share my IP"
won't work — put the app on a real URL:

**Permanent (recommended): Vercel or Netlify, free tier.**
Push this repo to GitHub, then import it in the Vercel/Netlify dashboard
(framework: Vite, build `npm run build`, output `dist/`). Every `git push`
redeploys. SPA fallbacks are already configured (`vercel.json` for Vercel,
`public/_redirects` for Netlify) so deep links like `/room/ABC12` load
directly. No env vars needed — together mode uses the PeerJS cloud.

**Ad-hoc (no deploy): an HTTPS tunnel to your dev server.**
```bash
npm run dev
# in another terminal (no install needed with winget/brew: cloudflared)
cloudflared tunnel --url http://localhost:5173
```
Share the printed `https://….trycloudflare.com` URL. `ngrok http 5173` works
the same way. The tunnel only lives while your terminal is open.

The signaling server in `server/` stays optional; if you self-host it, run it
on Render / Railway / Fly.io and set the `VITE_PEER_*` env vars at build time.

## Assumptions & decisions

- **Burst mode** (capture more shots than slots, then pick) is deferred to
  Phase 3; Phase 1 ships exactly-N shots with per-slot retake.
- Captures are **mirrored** to match the preview, the way a mirror (and every
  purikura booth) behaves.
- Photos are captured at the camera's native resolution and center-cropped to
  the strip slot's aspect ratio, so 300 DPI exports stay sharp.
- `ctx.filter` is used for filters; it is supported everywhere except older
  Safari. If old-Safari support ever matters, add a pixel-level fallback.
- Privacy: everything is client-side; photos never leave the device.
- In dev, the booth store is exposed as `window.__boothStore` so the flow can
  be driven from the console (e.g. with a fake `getUserMedia`) for testing.
