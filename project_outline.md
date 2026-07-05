# Build Prompt — "instax purikura" (couple photobooth web app)

> Paste this whole file into Claude Code as your project brief. It's written as an
> instruction set for you (Claude Code). Read it fully, then propose a plan before
> writing code. Build incrementally, commit after each milestone, and keep a running
> `README.md` and `PROGRESS.md`.

---

## 1. What we're building

A cute online **photobooth / purikura** web app for couples — especially long-distance
couples — to take photo-strips together in real time (or solo), style them with themes
and filters, and download a **print-ready** strip as PNG or PDF.

Think classic instant-film photo strip + Japanese purikura decoration culture: a warm,
minimal cream canvas with vibrant pastel accents, rounded frames, playful type, and a
"made for two" feeling.

**Working name:** `instax purikura`.
(Note for later: "Instax" is a Fujifilm trademark. Fine for a private project among
friends, but if this ever goes public, pick a distinct product name. Use `instax purikura`
as the in-app display name for now but keep the brand string in **one config constant** so
it's a one-line change later.)

**Scale:** small and personal — a handful of users at a time, no need to design for mass
scale, heavy infra, or complex accounts. Optimize for delight and simplicity, not throughput.

**Reference vibe:** the user shared screenshots of an app called "Angie / getangie.id" as a
*mood/flow* reference only. Match the *feeling* (clean cream layout, colorful accent
headlines, pastel theme cards, film-style strips, rounded pill buttons). **Do NOT copy their
branding, name, or exact assets** — design something original.

---

## 2. Core user flows

### A. Landing
- A warm landing page with a big playful headline (some words in pink/blue/mint accent
  colors), a short subtitle, and primary actions:
  - **Open the photobooth** (solo mode) → dark rounded pill button
  - **Take photos together** (create/join a room for LDR mode)
- Minimal, lots of whitespace, cream background.

### B. Solo mode (works offline)
1. Pick a **theme/template** (pink / blue / mint cards, like the reference — see schema in §5).
2. Grant camera permission; live webcam preview appears.
3. **Capture sequence:** an animated countdown (3-2-1) then snap, repeated for N shots
   (default 4). Show a small "shot 2 / 4" indicator and a flash/shutter effect.
4. **Review & select:** if more shots than slots were taken (optional "burst" mode), let the
   user pick which photos fill the strip; otherwise auto-fill in order. Allow retake.
5. **Pick a filter** (Retro / Film / Cool, etc. — see schema in §5). Live-preview the whole
   strip as the filter changes.
6. **Export:** download as **PNG** (image) and **PDF** (print-ready), with the date and
   `instax purikura` label rendered on the strip.

### C. Together mode (real-time, for LDR couples)
1. Person A clicks **Take photos together** → creates a **room** and gets a short shareable
   **code + link**.
2. Person B opens the link / enters the code → joins the room.
3. Both webcams connect peer-to-peer (WebRTC). Show both video feeds **side by side** in one
   frame (like the reference screenshot with two people).
4. Either person picks the theme; both see the same choice (shared room state).
5. **Synced countdown & capture:** when one starts the countdown, both clients capture a frame
   at the same moment. Each strip slot becomes a **side-by-side composite** of both people's
   frames (so the couple appears together in every photo).
6. Filter selection and export work the same as solo mode; both people can download the final
   strip.
7. If the connection drops, degrade gracefully (show a reconnect prompt; never lose already-
   captured shots).

> Solo mode must fully work **offline** (PWA). Together mode obviously needs a connection.

---

## 3. Recommended stack & architecture

I've chosen a stack optimized for: fast build, cute custom design, real-time video, offline
solo use, and a clean path to a native app later. Use this unless you hit a concrete blocker —
if you do, flag it and propose an alternative before switching.

**Frontend**
- **React 18 + TypeScript + Vite** — fast dev, simple, great for a PWA.
- **Tailwind CSS** — quick to build the pastel design; define the palette as theme tokens.
- **Framer Motion** — countdown, shutter flash, card transitions, cute micro-interactions.
- **Zustand** — lightweight global state (session, room, selected theme/filter, captured shots).
- **React Router** — routes: `/` (landing), `/booth` (solo), `/room/:code` (together), `/result`.

**Camera + image pipeline**
- `navigator.mediaDevices.getUserMedia` for the webcam (requires HTTPS or localhost).
- **Canvas 2D API** for compositing the strip and applying filters (`ctx.filter`,
  `drawImage`, blend modes). Add film **grain** by overlaying a noise texture at low opacity.
- **PNG export:** `canvas.toBlob`. **PDF export:** `jsPDF` (or `pdf-lib`), sized for a real
  print (e.g. a 2×6 inch classic strip at 300 DPI; also offer an A6/4×6 sheet with two strips
  side by side, matching the reference where two strips print together).

**Real-time (together mode)**
- **WebRTC via PeerJS** for peer-to-peer video between the two clients.
- For the prototype, PeerJS can use its hosted signaling; for something you control, include a
  **tiny Node signaling server** (see below). Given the small scale, this is plenty.
- Share minimal **room state** (chosen theme, capture trigger, ready flags) over a WebRTC data
  channel (or a small socket channel) so both clients stay in sync.

**Optional tiny backend** (`/server`, only needed for Together mode you self-host)
- **Node + Express + `ws`** (or Socket.IO) as a signaling relay: create/join room, exchange
  WebRTC offers/answers/ICE, relay the "start countdown" signal. No database needed — rooms
  live in memory and expire when empty.
- Keep it optional: if run without the server, solo mode still works 100%.

**Offline + future native app**
- **`vite-plugin-pwa`** → installable PWA, offline solo mode, app icon. This already satisfies
  "make it into an application" on phones and desktops.
- **Future:** wrap the same codebase with **Capacitor** to ship real iOS/Android apps with
  ~100% code reuse. Structure the project so this is a later add, not a rewrite.

**Deployment**
- Frontend: **Vercel** or **Netlify** (static).
- Signaling server (if used): **Render / Railway / Fly.io** (one small always-on instance).

---

## 4. Extensibility is a first-class requirement

Themes and filters **must** be data-driven so new ones can be added later by dropping in a
config + assets — **no core code changes** to add a new theme or filter.

- All templates live in `src/data/templates/` (one JSON/TS file each) and are auto-registered
  via an index that globs the folder.
- All filters live in `src/data/filters/` the same way.
- Adding a theme = add its config + optional decoration/sticker PNGs → it appears in the picker
  automatically.
- Adding a filter = add its config → it appears in the filter carousel automatically.

Build a **template editor** page later (Phase 3) that writes these configs, but the config-file
approach must work on its own first.

---

## 5. Data schemas

Define these as TypeScript types and validate configs at load. Starter schemas:

### Template (theme)
```ts
type Template = {
  id: string;                 // "pink-classic"
  name: string;               // "pink"  (shown on the picker card)
  layout: "vertical-strip";   // extensible: add "grid", "polaroid" later
  photoCount: number;         // default 4
  orientation: "portrait";    // per-photo orientation
  frame: {
    backgroundColor: string;  // strip paper color
    accentColor: string;      // border/inner frame color
    borderWidth: number;      // px in the render space
    padding: number;
    gap: number;              // gap between photos
    cornerRadius: number;
  };
  footer: {
    showDate: boolean;        // e.g. "2026.06.29"
    showBranding: boolean;
    brandingText: string;     // "instax purikura"
    textColor: string;
    fontFamily: "mono";       // date/label reads like instant-film mono type
  };
  decorations?: Array<{       // optional stickers (purikura flavor)
    src: string;              // /decorations/heart.png
    x: number; y: number;     // 0..1 relative to strip
    scale: number; rotation: number;
    anchor?: "corner" | "center";
  }>;
};
```
Ship at least three: **pink**, **blue**, **mint** (matching the reference cards).

### Filter
```ts
type Filter = {
  id: string;                 // "film"
  name: string;               // "Film"
  css: string;                // canvas ctx.filter string, e.g. "contrast(1.05) saturate(0.9) sepia(0.12) brightness(1.02)"
  grain?: number;             // 0..1 grain overlay opacity
  vignette?: number;          // 0..1
};
```
Ship at least three: **Retro**, **Film**, **Cool** (plus a **None/Original**).

### Room (together mode, in-memory)
```ts
type Room = {
  code: string;               // short shareable code
  hostPeerId: string;
  guestPeerId?: string;
  templateId: string;
  status: "waiting" | "connected" | "capturing" | "done";
};
```

---

## 6. Design system (make it cute + classic)

**Vibe:** warm, minimal, couple-friendly, playful pastels on cream. Generous whitespace,
rounded everything, soft shadows, gentle spring animations. Not corporate, not childish —
"tasteful cute."

**Palette (define as Tailwind theme tokens):**
- Canvas / paper: cream `#FAF7F2`, off-white `#F5F1EC`
- Ink: `#1A1A1A`; muted text: `#8A8580`
- Pink: soft `#F4A9BE`, strong `#EC6F9C`
- Blue: soft `#9BB9E8`, strong `#5B8DD9`
- Mint: soft `#A8D8C0`, strong `#6BC298`
- Use accent colors for headline words, theme cards, and highlights — one accent per moment,
  never a rainbow soup.

**Type (all free — Google Fonts / Fontshare):**
- Display: **Fraunces** (variable, warm cute-classic serif) for big headlines.
- Body/UI: **Inter** or **General Sans** — clean sans, small muted captions.
- Mono: **Space Mono** for the strip date/label ("2026.06.29", "instax purikura") to get that
  instant-film printed-label feel.

**Components:**
- Dark rounded **pill buttons** (`#1A1A1A`, white text) for primary; outlined pills for secondary.
- Pastel **theme cards** showing a mini preview of the strip in that color, with a selected state
  (accent-colored ring), exactly like the reference "PICK A THEME" screen.
- **Filter carousel** at the bottom showing the strip rendered in each filter, selected one
  emphasized (bold label), like the reference "PICK A FILTER" screen.
- Animated **countdown** (big number, scale+fade), **shutter flash** (white overlay flash),
  soft **film-strip** presentation of the final result with a subtle drop shadow / slight tilt.
- Nice empty/permission states: friendly copy if the camera is blocked or missing.

**Microcopy:** warm and a little playful (e.g. "say cheese 🫶", "one moment, made at once").
Keep it light; don't overdo emoji.

---

## 7. Suggested project structure

```
instax-purikura/
├─ src/
│  ├─ routes/            # Landing, Booth (solo), Room (together), Result
│  ├─ components/        # Button, ThemeCard, FilterCarousel, Countdown, StripPreview, CameraView
│  ├─ features/
│  │  ├─ capture/        # getUserMedia, countdown, shot sequence
│  │  ├─ compose/        # canvas strip compositor + filters + grain + export (png/pdf)
│  │  └─ realtime/       # PeerJS room create/join, sync, dual-frame capture
│  ├─ data/
│  │  ├─ templates/      # one file per theme, auto-registered
│  │  └─ filters/        # one file per filter, auto-registered
│  ├─ store/             # Zustand stores
│  ├─ lib/               # types, config constants (BRAND_NAME here), helpers
│  └─ styles/            # tailwind + tokens
├─ public/
│  ├─ decorations/       # sticker PNGs
│  └─ icons/             # PWA icons
├─ server/               # optional tiny signaling server (Node + ws)
├─ README.md
└─ PROGRESS.md
```

---

## 8. Build plan (milestones — commit after each)

**Phase 0 — Scaffold**
- Vite + React + TS + Tailwind + Router + Zustand. Design tokens & fonts wired up.
- Landing page with the headline, subtitle, and the two primary actions. Looks great already.

**Phase 1 — Solo photobooth MVP (offline-capable)**
- Theme picker (pink/blue/mint from configs).
- Camera preview + countdown + N-shot capture with flash/shutter + "shot x/N" indicator + retake.
- Canvas strip compositor rendering the selected template (frame, gaps, date, branding).
- Filter carousel (Retro/Film/Cool/None) with live strip preview + grain.
- Export **PNG** and print-ready **PDF** (single strip + a 4×6 two-strip sheet).
- PWA (installable, offline). **This is a complete, usable product on its own.**

**Phase 2 — Together mode (real-time LDR)**
- Room create/join (code + link). Optional tiny signaling server in `/server`.
- WebRTC dual video, side-by-side frame.
- Shared theme selection + synced countdown; each slot composites both people's frames.
- Reconnect handling; both users can export the final strip.

**Phase 3 — Customization & polish**
- In-app **template editor** that writes new template configs; sticker/decoration support.
- More filters; filter intensity slider (optional).
- Saved local gallery of past strips (IndexedDB); nicer transitions and sound (optional shutter SFX).

**Phase 4 — Future (scaffold-friendly, don't build now)**
- Capacitor native iOS/Android wrap.
- Live presence cursors with name labels in a room (the cute "Alden :0" cursor).
- Optional lightweight accounts / cloud saves.

---

## 9. Non-goals / constraints

- No large-scale infra, no analytics/tracking, no ads. Privacy-friendly: photos stay client-side;
  nothing is uploaded to a server unless a future feature explicitly asks.
- No mandatory login. Rooms are ephemeral and code-based.
- Don't over-engineer for scale; a couple of concurrent rooms is the target.
- Keep dependencies lean and current; prefer well-maintained libraries.

---

## 10. How I want you (Claude Code) to work

- Start by restating the plan and the Phase 0–1 task list, then build.
- Work in small, reviewable commits; after each milestone update `PROGRESS.md` and the `README.md`
  (setup, run, build, deploy, and "how to add a new theme/filter" instructions).
- Prefer real, working increments over stubs. After Phase 1, I should be able to run it locally and
  take a real strip.
- Ask me before doing anything destructive or introducing a paid/external service.
- Handle camera permissions, HTTPS requirement, and "no camera / permission denied" gracefully.
- Note any assumptions inline in the README rather than blocking on questions where a sensible
  default exists.
- Put the brand string, default photo count, and default strip dimensions in one config file so
  they're easy to change.

---

**Deliverable for this first run:** Phases 0 and 1 fully working (a cute, offline-capable solo
photobooth that exports a print-ready strip), with the codebase structured so Phases 2–4 slot in
cleanly. Then summarize what's done and what's next.