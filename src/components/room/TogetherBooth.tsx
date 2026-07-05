import { useEffect, useRef, useState } from "react";
import { captureFrame } from "../../features/capture/captureFrame";
import { photoAspect } from "../../features/compose/layout";
import { compositeSideBySide } from "../../features/realtime/composite";
import type { useRoom } from "../../features/realtime/useRoom";
import { templates } from "../../data/templates";
import type { Template } from "../../lib/types";
import { useBoothStore } from "../../store/boothStore";
import Countdown from "../Countdown";
import PillButton from "../PillButton";
import ShutterFlash from "../ShutterFlash";
import ThemeCard from "../ThemeCard";
import VideoTile from "./VideoTile";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** How long to wait for the partner's half-frames before giving up on a run. */
const PARTNER_FRAME_TIMEOUT_MS = 10_000;

type CaptureRun = { run: number; slots: number[] };

type Props = {
  room: ReturnType<typeof useRoom>;
  template: Template | undefined;
  /** Set (locally or by the partner's message) to trigger a synced run. */
  captureRun: CaptureRun | null;
  onStart: (slots: number[]) => void;
  onDone: () => void;
  onPickTheme: (template: Template) => void;
};

export default function TogetherBooth({
  room,
  template,
  captureRun,
  onStart,
  onDone,
  onPickTheme,
}: Props) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const shots = useBoothStore((s) => s.shots);

  const [count, setCount] = useState<number | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [hiccup, setHiccup] = useState(false);

  // half-frames per slot: mine captured locally, theirs arriving over the wire
  const halvesRef = useRef(new Map<number, { mine?: Blob; theirs?: Blob }>());
  const lastRunRef = useRef(0);

  const slotAspect = template ? photoAspect(template) : 1.4;
  const halfAspect = slotAspect / 2;

  function halfEntry(slot: number) {
    let entry = halvesRef.current.get(slot);
    if (!entry) {
      entry = {};
      halvesRef.current.set(slot, entry);
    }
    return entry;
  }

  async function tryCompose(slot: number) {
    const entry = halfEntry(slot);
    if (!entry.mine || !entry.theirs) return;
    // host is always the left half on both clients → identical strips
    const shot = room.isHost
      ? await compositeSideBySide(entry.mine, entry.theirs)
      : await compositeSideBySide(entry.theirs, entry.mine);
    useBoothStore.getState().setShot(slot, shot);
  }

  useEffect(
    () =>
      room.subscribe((msg) => {
        if (msg.t !== "frame") return;
        halfEntry(msg.slot).theirs = new Blob([msg.buf], { type: "image/png" });
        tryCompose(msg.slot).catch(console.error);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room.subscribe],
  );

  // a new capture run (started here or by the partner) kicks off the sequence
  useEffect(() => {
    if (!captureRun || captureRun.run <= lastRunRef.current) return;
    lastRunRef.current = captureRun.run;
    runSequence(captureRun.slots).catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [captureRun]);

  async function runSequence(slots: number[]) {
    const video = localVideoRef.current;
    if (!video || running) return;
    setRunning(true);
    setHiccup(false);
    try {
      for (let i = 0; i < slots.length; i++) {
        setActiveSlot(slots[i]);
        for (let c = 3; c >= 1; c--) {
          setCount(c);
          await sleep(850);
        }
        setCount(null);
        setFlashKey((k) => k + 1);
        const mine = await captureFrame(video, halfAspect);
        URL.revokeObjectURL(mine.url); // only the composite goes into the store
        halfEntry(slots[i]).mine = mine.blob;
        room.send({ t: "frame", slot: slots[i], buf: await mine.blob.arrayBuffer() });
        tryCompose(slots[i]).catch(console.error);
        if (i < slots.length - 1) await sleep(900);
      }

      // wait for the partner's halves to land and composite
      setActiveSlot(null);
      const deadline = Date.now() + PARTNER_FRAME_TIMEOUT_MS;
      while (Date.now() < deadline) {
        const current = useBoothStore.getState().shots;
        if (slots.every((slot) => current[slot] !== null)) break;
        await sleep(150);
      }
      const finalShots = useBoothStore.getState().shots;
      if (slots.some((slot) => finalShots[slot] === null)) setHiccup(true);
      onDone();
    } finally {
      setRunning(false);
      setCount(null);
      setActiveSlot(null);
    }
  }

  const waitingForPartnerFrames =
    running && activeSlot === null && count === null;

  return (
    <div className="flex flex-col items-center gap-6 px-6">
      <div className="text-center">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          together, <span className="text-pink-strong">say cheese</span> 🫶
        </h1>
        <p className="mt-3 text-muted">
          the countdown runs on both screens — every photo holds you both.
        </p>
      </div>

      {/* shared theme row */}
      <div className="flex max-w-full gap-3 overflow-x-auto px-2 py-1">
        {templates.map((t) => (
          <div key={t.id} className="shrink-0 scale-90">
            <ThemeCard
              template={t}
              selected={t.id === template?.id}
              onSelect={() => onPickTheme(t)}
            />
          </div>
        ))}
      </div>

      {/* one shared frame, two booths */}
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-ink/90 shadow-lg"
        style={{ aspectRatio: `${slotAspect}` }}
      >
        <div className="flex h-full">
          <div className="h-full w-1/2 border-r border-cream/20">
            {room.isHost ? (
              <VideoTile stream={room.localStream} mirrored label="you" videoRef={localVideoRef} />
            ) : (
              <VideoTile
                stream={room.remoteStream}
                label="your person"
                placeholder="waiting for their camera…"
              />
            )}
          </div>
          <div className="h-full w-1/2">
            {room.isHost ? (
              <VideoTile
                stream={room.remoteStream}
                label="your person"
                placeholder="waiting for their camera…"
              />
            ) : (
              <VideoTile stream={room.localStream} mirrored label="you" videoRef={localVideoRef} />
            )}
          </div>
        </div>

        {running && activeSlot !== null && template && (
          <div className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1 font-mono text-xs text-cream">
            shot {activeSlot + 1} / {template.photoCount}
          </div>
        )}
        {waitingForPartnerFrames && (
          <div className="absolute inset-x-0 bottom-3 text-center font-mono text-xs text-cream/80">
            trading photos with your person…
          </div>
        )}
        <Countdown count={count} />
        <ShutterFlash flashKey={flashKey} />
      </div>

      {/* thumbnail rail */}
      {template && (
        <div className="flex gap-3">
          {shots.slice(0, template.photoCount).map((shot, i) => (
            <div
              key={i}
              className={`h-14 overflow-hidden rounded-lg border-2 ${
                activeSlot === i ? "border-pink-strong" : "border-ink/10"
              }`}
              style={{ aspectRatio: `${slotAspect}` }}
            >
              {shot && (
                <img src={shot.url} alt={`shot ${i + 1}`} className="h-full w-full object-cover" />
              )}
            </div>
          ))}
        </div>
      )}

      {hiccup && (
        <p className="font-mono text-xs text-pink-strong">
          some photos got lost in transit — you can retake them below.
        </p>
      )}

      {!running && template && (
        <PillButton
          onClick={() => onStart(shots.map((_, i) => i))}
          disabled={!room.remoteStream}
        >
          {room.remoteStream ? "start the countdown" : "waiting for their video…"}
        </PillButton>
      )}
      {!running && !template && (
        <p className="font-mono text-xs text-muted">pick a theme to unlock the shutter ♡</p>
      )}
    </div>
  );
}
