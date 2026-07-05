# instax purikura ♡

A cute photobooth / purikura web app for couples — snap a photo strip (solo, or
together over the internet in a later phase), style it with themes and filters,
and download a print-ready strip.

> "instax" is a Fujifilm trademark — fine for a private project, but rename
> before going public. The brand string lives in one place:
> [`src/lib/config.ts`](src/lib/config.ts) (`BRAND_NAME`).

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

## Deployment

Static site — deploy `dist/` to Vercel or Netlify. Together mode (Phase 2)
will add an optional tiny signaling server.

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
