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

Both are data-driven — no core code changes needed. *(Details land with
Phase 1's data layer.)*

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
