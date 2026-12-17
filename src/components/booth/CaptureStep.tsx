import { useEffect, useRef, useState } from "react";
import { captureFrame } from "../../features/capture/captureFrame";
import { useCamera, type CameraStatus } from "../../features/capture/useCamera";
import { photoAspect } from "../../features/compose/layout";
import type { Template } from "../../lib/types";
import { useBoothStore } from "../../store/boothStore";
import Countdown from "../Countdown";
import PillButton from "../PillButton";
import ShutterFlash from "../ShutterFlash";
import ThemeDots, { stepTemplate } from "../tryon/ThemeDots";
import TryOnFrame from "../tryon/TryOnFrame";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Props = {
  template: Template;
  /** Which strip slots to fill in this run (all of them, or one retake). */
  slots: number[];
  onDone: () => void;
  /** Back out of a single retake (to the review). Omit to hide the button. */
  onBack?: () => void;
};

const statusCopy: Partial<Record<CameraStatus, { title: string; body: string }>> = {
  denied: {
    title: "the camera is shy",
    body: "we can't see you yet — allow camera access in your browser's site settings, then try again.",
  },
  notfound: {
    title: "no camera found",
    body: "plug in a webcam or try another device — the booth needs eyes!",
  },
  insecure: {
    title: "needs a secure connection",
    body: "the camera only works over https (or on localhost).",
  },
  error: {
    title: "something hiccuped",
    body: "the camera couldn't start. a refresh usually fixes it.",
  },
};

export default function CaptureStep({ template, slots: slotsProp, onDone, onBack }: Props) {
  // freeze the slot list at mount — it's derived from the store, which
  // changes underneath us as shots land mid-sequence
  const slots = useRef(slotsProp).current;
  const { videoRef, status, start } = useCamera();
  const setShot = useBoothStore((s) => s.setShot);
  const setTemplate = useBoothStore((s) => s.setTemplate);
  const shots = useBoothStore((s) => s.shots);

  const [count, setCount] = useState<number | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const runningRef = useRef(false);

  const aspect = photoAspect(template);
  // the theme is tried on here, before a full run; a retake keeps its strip's theme
  const choosing = !running && slots.length === template.photoCount;
  const pick = (t: Template) => setTemplate(t.id, t.photoCount);

  useEffect(() => {
    start();
  }, [start]);

  async function runSequence() {
    const video = videoRef.current;
    if (!video || runningRef.current) return;
    runningRef.current = true;
    setRunning(true);
    try {
      for (let i = 0; i < slots.length; i++) {
        setActiveSlot(slots[i]);
        for (let c = 3; c >= 1; c--) {
          setCount(c);
          await sleep(850);
        }
        setCount(null);
        setFlashKey((k) => k + 1);
        const shot = await captureFrame(video, aspect);
        setShot(slots[i], shot);
        if (i < slots.length - 1) await sleep(900);
      }
      await sleep(650);
      onDone();
    } catch (err) {
      console.error(err);
    } finally {
      runningRef.current = false;
      setRunning(false);
      setCount(null);
      setActiveSlot(null);
    }
  }

  const problem = statusCopy[status];

  return (
    <div className="flex flex-col items-center gap-6 px-6">
      <div className="text-center">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          say <span className="text-blue-strong">cheese</span> 🫶
        </h1>
        <p className="mt-3 text-muted">
          {choosing
            ? "swipe the picture to try on a theme, then strike a pose."
            : slots.length === 1
              ? "one retake, make it count."
              : `${slots.length} shots, three seconds apart. strike a pose!`}
        </p>
      </div>

      {/* the camera, seen through one slot of the chosen strip */}
      <TryOnFrame
        template={template}
        aspect={aspect}
        onSwipe={choosing ? (dir) => pick(stepTemplate(template, dir)) : undefined}
        className="w-full max-w-md"
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="h-full w-full -scale-x-100 object-cover"
        />

        {status === "requesting" && (
          <div className="absolute inset-0 flex items-center justify-center font-mono text-sm text-cream/80">
            warming up the camera…
          </div>
        )}
        {problem && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="font-display text-2xl font-semibold text-cream">{problem.title}</p>
            <p className="text-sm text-cream/70">{problem.body}</p>
            {(status === "denied" || status === "error") && (
              <button
                type="button"
                onClick={start}
                className="mt-2 rounded-full border border-cream/40 px-5 py-2 font-mono text-xs text-cream hover:bg-cream/10"
              >
                try again
              </button>
            )}
          </div>
        )}

        {running && activeSlot !== null && (
          <div className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1 font-mono text-xs text-cream">
            shot {activeSlot + 1} / {template.photoCount}
          </div>
        )}
        <Countdown count={count} />
        <ShutterFlash flashKey={flashKey} />
      </TryOnFrame>

      {choosing && <ThemeDots value={template} onPick={pick} />}

      {/* thumbnail rail */}
      <div className="flex gap-3">
        {shots.map((shot, i) => (
          <div
            key={i}
            className={`h-12 overflow-hidden rounded-lg border-2 sm:h-16 ${
              activeSlot === i ? "border-pink-strong" : "border-ink/10"
            }`}
            style={{ aspectRatio: `${aspect}` }}
          >
            {shot && (
              <img src={shot.url} alt={`shot ${i + 1}`} className="h-full w-full object-cover" />
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        {!running && (
          <>
            {onBack && (
              <PillButton variant="secondary" onClick={onBack}>
                ← back
              </PillButton>
            )}
            <PillButton onClick={runSequence} disabled={status !== "ready"}>
              start the countdown
            </PillButton>
          </>
        )}
      </div>
    </div>
  );
}
