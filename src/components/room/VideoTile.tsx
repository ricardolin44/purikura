import { useEffect, useRef, type MutableRefObject } from "react";

type Props = {
  stream: MediaStream | null;
  /** Mirror the video (used for your own preview, like a mirror). */
  mirrored?: boolean;
  label: string;
  /** Placeholder copy shown while there's no stream yet. */
  placeholder?: string;
  /** Optional external ref to the <video>, for frame capture. */
  videoRef?: MutableRefObject<HTMLVideoElement | null>;
};

export default function VideoTile({ stream, mirrored = false, label, placeholder, videoRef }: Props) {
  const innerRef = useRef<HTMLVideoElement | null>(null);
  const ref = videoRef ?? innerRef;

  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {stream ? (
        <video
          ref={ref}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover ${mirrored ? "-scale-x-100" : ""}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-4 text-center font-mono text-xs text-cream/60">
          {placeholder ?? "…"}
        </div>
      )}
      <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-ink/50 px-2.5 py-0.5 font-mono text-[10px] text-cream">
        {label}
      </span>
    </div>
  );
}
