import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";
import RoomDone from "../components/room/RoomDone";
import TogetherBooth from "../components/room/TogetherBooth";
import VideoTile from "../components/room/VideoTile";
import { getFilter } from "../data/filters";
import { getTemplate } from "../data/templates";
import { bakeStrip } from "../features/compose/bake";
import { useRoom, type RoomPhase } from "../features/realtime/useRoom";
import { BASE_URL } from "../lib/base";
import { useBoothStore } from "../store/boothStore";

type View = "booth" | "done";

const phaseCopy: Partial<Record<RoomPhase, { title: string; body: string }>> = {
  camera: { title: "warming up the camera…", body: "one sec — say hi to the lens." },
  "camera-error": {
    title: "the camera is shy",
    body: "we can't see you — allow camera access in your browser's site settings, then reload.",
  },
  signaling: { title: "connecting…", body: "finding the fastest way to your person." },
  joining: { title: "knocking on the door…", body: "connecting you to the room." },
  "not-found": {
    title: "room not found",
    body: "double-check the code — or ask your person to open a new room.",
  },
  disconnected: {
    title: "connection dropped",
    body: "your captured shots are safe on this device. reconnect when you're ready.",
  },
  error: { title: "something hiccuped", body: "the connection couldn't start. try again?" },
};

export default function Room() {
  const { code = "new" } = useParams();
  const [search] = useSearchParams();
  // a host may bring its own code: /room/new?code=XXXXX
  const room = useRoom(code, search.get("code"));

  const templateId = useBoothStore((s) => s.templateId);
  const shots = useBoothStore((s) => s.shots);
  const setTemplate = useBoothStore((s) => s.setTemplate);
  const template = getTemplate(templateId);

  const [view, setView] = useState<View>("booth");
  const [captureRun, setCaptureRun] = useState<{ run: number; slots: number[] } | null>(null);
  const runCounter = useRef(0);
  const wasConnected = useRef(false);
  const [copied, setCopied] = useState(false);

  const complete =
    !!template &&
    shots.length === template.photoCount &&
    shots.every((shot) => shot !== null);

  // on first connect: drop any stale solo shots + gallery; share theme choice
  useEffect(() => {
    if (room.phase === "connected" && !wasConnected.current) {
      wasConnected.current = true;
      const state = useBoothStore.getState();
      state.clearShots();
      state.clearGallery();
      if (room.isHost && state.templateId) {
        room.send({ t: "theme", id: state.templateId });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.phase]);

  useEffect(
    () =>
      room.subscribe((msg) => {
        if (msg.t === "theme") {
          const t = getTemplate(msg.id);
          if (t) setTemplate(t.id, t.photoCount);
        } else if (msg.t === "capture") {
          runCounter.current = Math.max(runCounter.current, msg.run);
          setCaptureRun({ run: msg.run, slots: msg.slots });
          setView("booth");
        } else if (msg.t === "newset") {
          void goToNewSet();
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room.subscribe],
  );

  function startCapture(slots: number[]) {
    const run = ++runCounter.current;
    room.send({ t: "capture", slots, run });
    setCaptureRun({ run, slots });
    setView("booth");
  }

  // bake the finished strip (each side with its own chosen filter) into the
  // gallery, then reset to the theme picker. clearing captureRun stops the
  // freshly-mounted booth from re-running the previous capture sequence.
  async function goToNewSet() {
    const state = useBoothStore.getState();
    const tmpl = getTemplate(state.templateId);
    const complete =
      !!tmpl && state.shots.length === tmpl.photoCount && state.shots.every(Boolean);
    if (complete) {
      const baked = await bakeStrip(tmpl, getFilter(state.filterId), state.shots);
      useBoothStore.getState().addBakedStrip(baked);
    }
    useBoothStore.getState().newSet();
    setCaptureRun(null);
    setView("booth");
  }

  function startNewSet() {
    room.send({ t: "newset" });
    void goToNewSet();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${location.origin}${BASE_URL}room/${room.code}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard can be unavailable; the code is shown either way
    }
  }

  const info = phaseCopy[room.phase];

  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-6 pb-16 pt-2">
        {room.phase === "waiting" && (
          <div className="flex flex-col items-center gap-6 px-6 text-center">
            <div>
              <h1 className="font-display text-4xl font-semibold sm:text-5xl">
                your room is <span className="text-mint-strong">open</span>
              </h1>
              <p className="mt-3 text-muted">
                send this code to your person — the booth starts when they arrive.
              </p>
            </div>
            <div className="font-mono text-5xl font-bold tracking-[0.3em] text-ink">
              {room.code}
            </div>
            <PillButton variant="secondary" onClick={copyLink}>
              {copied ? "copied! ♡" : "copy invite link"}
            </PillButton>
            <div
              className="w-56 overflow-hidden rounded-2xl bg-ink/90 shadow-md"
              style={{ aspectRatio: "0.7" }}
            >
              <VideoTile stream={room.localStream} mirrored label="you" />
            </div>
            <p className="font-mono text-xs text-muted">waiting for your person…</p>
            {complete && (
              <Link
                to="/result"
                className="font-mono text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
              >
                they left? your strip is safe — export it →
              </Link>
            )}
          </div>
        )}

        {info && room.phase !== "waiting" && (
          <div className="flex max-w-sm flex-col items-center gap-4 px-6 text-center">
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">{info.title}</h1>
            <p className="text-muted">{info.body}</p>
            {(room.phase === "not-found" ||
              room.phase === "disconnected" ||
              room.phase === "error") && (
              <div className="flex items-center gap-3">
                <PillButton onClick={room.retry}>reconnect</PillButton>
                <PillButton variant="secondary" to="/">
                  home
                </PillButton>
              </div>
            )}
            {room.phase === "disconnected" && complete && (
              <Link
                to="/result"
                className="font-mono text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
              >
                or export the strip you already have →
              </Link>
            )}
          </div>
        )}

        {room.phase === "connected" && view === "booth" && (
          <TogetherBooth
            room={room}
            template={template}
            captureRun={captureRun}
            onStart={startCapture}
            onDone={() => setView("done")}
            onPickTheme={(t) => {
              setTemplate(t.id, t.photoCount);
              room.send({ t: "theme", id: t.id });
            }}
          />
        )}

        {room.phase === "connected" && view === "done" && template && (
          <RoomDone template={template} onRetake={startCapture} onNewSet={startNewSet} />
        )}
      </main>
    </div>
  );
}
