import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { templates } from "../../data/templates";
import { formatStripDate } from "../../features/compose/render";
import { assetUrl } from "../../lib/base";
import { BRAND_NAME, STRIP } from "../../lib/config";
import type { Template } from "../../lib/types";

/**
 * Render-space px (the 600-wide print) → container-query width units, so the
 * on-screen frame keeps the printed strip's proportions at any size.
 */
const cq = (px: number) => `${(px / STRIP.renderWidth) * 100}cqw`;

/** How far (screen px) a finger has to travel before it counts as a swipe. */
const SWIPE_PX = 50;
/** A quick flick counts even when it's short. */
const FLICK_PX_PER_MS = 0.5;

/** Shown before anyone has picked (the together booth starts without a theme). */
const BLANK_FRAME: Template["frame"] = {
  backgroundColor: "#F5F1EC",
  accentColor: "#FFFFFF",
  borderWidth: 8,
  padding: 40,
  gap: 26,
  cornerRadius: 10,
};

type Props = {
  template: Template | undefined;
  /** Aspect (w/h) of the photo window — the strip slot's, so what you see is what prints. */
  aspect: number;
  /** A swipe on the frame: 1 = next theme, -1 = previous. Omit to turn swiping off. */
  onSwipe?: (dir: 1 | -1) => void;
  /** What shows through the photo window: the live camera (or two). */
  children: ReactNode;
  className?: string;
};

const indexOf = (id: string | undefined) => templates.findIndex((t) => t.id === id);

/**
 * "Try it on": the live camera seen through one slot of the chosen strip —
 * paper, white photo border, date label and stickers drawn from the template.
 * Swiping slides new paper in around the picture; the camera itself never
 * moves or remounts, so the video keeps playing while you choose.
 */
export default function TryOnFrame({ template, aspect, onSwipe, children, className = "" }: Props) {
  const reduceMotion = useReducedMotion();
  const dragX = useMotionValue(0);
  const drag = useRef<{ x: number; t: number; captured: boolean } | null>(null);
  // direction the next change slides in from: a swipe says so; a tap on a dot
  // (or the partner's pick) slides by list order
  const swipeDir = useRef<1 | -1 | null>(null);
  const [shown, setShown] = useState<{ id: string | undefined; dir: 1 | -1 }>({
    id: template?.id,
    dir: 1,
  });
  if (template?.id !== shown.id) {
    const dir = swipeDir.current ?? (indexOf(template?.id) >= indexOf(shown.id) ? 1 : -1);
    swipeDir.current = null;
    setShown({ id: template?.id, dir });
  }

  const frame = template?.frame ?? BLANK_FRAME;
  const footerH =
    template && (template.footer.showDate || template.footer.showBranding)
      ? STRIP.footerHeight
      : frame.padding;

  const slide: Variants = reduceMotion
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        enter: (dir: number) => ({ x: `${dir * 100}%` }),
        center: { x: 0 },
        exit: (dir: number) => ({ x: `${dir * -100}%` }),
      };
  const transition = reduceMotion
    ? { duration: 0.2 }
    : { type: "spring" as const, stiffness: 320, damping: 34 };

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!onSwipe || e.button > 0) return;
    drag.current = { x: e.clientX, t: e.timeStamp, captured: false };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    // capture only once it's clearly a drag, so taps still reach buttons
    // inside the window (e.g. the camera's "try again")
    if (!d.captured && Math.abs(dx) > 8) {
      d.captured = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.captured && !reduceMotion) dragX.set(dx * 0.4);
  }

  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    animate(dragX, 0, { type: "spring", stiffness: 500, damping: 40 });
    if (e.type === "pointercancel" || !onSwipe) return;
    const dx = e.clientX - d.x;
    const speed = dx / Math.max(1, e.timeStamp - d.t);
    const flick = Math.abs(dx) > 15 && Math.abs(speed) > FLICK_PX_PER_MS;
    if (Math.abs(dx) < SWIPE_PX && !flick) return;
    const dir = dx < 0 ? 1 : -1;
    swipeDir.current = dir;
    onSwipe(dir);
  }

  const layer = (content: ReactNode) => (
    <AnimatePresence initial={false} custom={shown.dir}>
      <motion.div
        key={template?.id ?? "blank"}
        custom={shown.dir}
        variants={slide}
        initial="enter"
        animate="center"
        exit="exit"
        transition={transition}
        className="absolute inset-0"
      >
        {content}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <div
      className={`@container relative touch-pan-y select-none overflow-hidden rounded-2xl shadow-lg ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {/* paper + footer label, behind the picture */}
      <motion.div className="absolute inset-0" style={{ x: dragX }} aria-hidden>
        {layer(<Paper template={template} footerH={footerH} />)}
      </motion.div>

      {/* the photo window stays put; only the paper around it changes */}
      <div className="relative" style={{ padding: `${cq(frame.padding)} ${cq(frame.padding)} 0` }}>
        <div
          className="transition-colors duration-300"
          style={{
            backgroundColor: frame.accentColor,
            padding: cq(frame.borderWidth),
            borderRadius: cq(frame.cornerRadius),
          }}
        >
          <div
            className="relative overflow-hidden bg-ink/90"
            style={{
              aspectRatio: `${aspect}`,
              borderRadius: cq(Math.max(0, frame.cornerRadius - frame.borderWidth)),
            }}
          >
            {children}
          </div>
        </div>
        <div style={{ height: cq(footerH) }} />
      </div>

      {/* stickers sit on top, like on the print */}
      {template?.decorations?.length ? (
        <motion.div className="pointer-events-none absolute inset-0" style={{ x: dragX }} aria-hidden>
          {layer(template.decorations.map((dec, i) => <Sticker key={i} dec={dec} />))}
        </motion.div>
      ) : null}
    </div>
  );
}

function Paper({ template, footerH }: { template: Template | undefined; footerH: number }) {
  const paper = template?.frame.backgroundColor ?? BLANK_FRAME.backgroundColor;
  const footer = template?.footer;
  return (
    <div className="absolute inset-0" style={{ backgroundColor: paper }}>
      {footer && (footer.showBranding || footer.showDate) && (
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center font-mono leading-none"
          style={{ height: cq(footerH), color: footer.textColor, gap: cq(10) }}
        >
          {footer.showBranding && (
            <span className="font-bold" style={{ fontSize: cq(34) }}>
              {footer.brandingText || BRAND_NAME}
            </span>
          )}
          {footer.showDate && (
            <span style={{ fontSize: cq(24) }}>{formatStripDate(new Date())}</span>
          )}
        </div>
      )}
    </div>
  );
}

type Decoration = NonNullable<Template["decorations"]>[number];

/**
 * One sticker, sized like the renderer sizes it (natural width × scale in the
 * 600-wide render space). Its y is spread over this one-slot frame rather
 * than the whole strip, so the stickers still frame the picture.
 */
function Sticker({ dec }: { dec: Decoration }) {
  const [naturalWidth, setNaturalWidth] = useState<number | null>(null);
  const corner = dec.anchor === "corner";
  return (
    <img
      src={assetUrl(dec.src)}
      alt=""
      draggable={false}
      onLoad={(e) => setNaturalWidth(e.currentTarget.naturalWidth)}
      className="absolute max-w-none"
      style={{
        left: `${dec.x * 100}%`,
        top: `${dec.y * 100}%`,
        width: naturalWidth ? cq(naturalWidth * dec.scale) : 0,
        visibility: naturalWidth ? "visible" : "hidden",
        transform: `${corner ? "" : "translate(-50%, -50%) "}rotate(${dec.rotation}deg)`,
        transformOrigin: corner ? "top left" : "center",
      }}
    />
  );
}
