import type Peer from "peerjs";

type PeerOptions = NonNullable<ConstructorParameters<typeof Peer>[1]>;

/**
 * Together-mode wire protocol.
 *
 * Signaling trick: the room code IS the host's PeerJS id (prefixed), so no
 * room database or custom backend is needed — the guest connects straight to
 * `PEER_PREFIX + code`. Signaling uses the free PeerJS cloud by default, or a
 * self-hosted server via VITE_PEER_* env vars (see /server).
 */
export const PEER_PREFIX = "instax-purikura-";

/** No 0/O/1/I/L — codes get read out loud over voice calls. */
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function makeRoomCode(length = 5): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

/** A valid room code: 5 characters from CODE_ALPHABET (keep the two in step). */
export const CODE_PATTERN = /^[2-9A-HJKMNP-Z]{5}$/;

/** A code someone brought (e.g. Futari's `/room/new?code=`), cleaned up, or null if it isn't valid. */
export function parseRoomCode(raw: string | null | undefined): string | null {
  const code = (raw ?? "").trim().toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

export function roomPeerId(code: string): string {
  return PEER_PREFIX + code.toLowerCase();
}

export type RoomMessage =
  /** Shared theme choice — either side can pick. */
  | { t: "theme"; id: string }
  /** Start a synced capture run for these strip slots. `run` de-dupes triggers. */
  | { t: "capture"; slots: number[]; run: number }
  /** One captured half-frame (PNG bytes) for a slot. */
  | { t: "frame"; slot: number; buf: ArrayBuffer }
  /** Save the finished strip to the gallery and start a fresh set together. */
  | { t: "newset" };

/** Peer server options: PeerJS cloud unless VITE_PEER_HOST is set. */
export function peerOptions(): PeerOptions {
  const host = import.meta.env.VITE_PEER_HOST as string | undefined;
  if (!host) return {};
  return {
    host,
    port: Number(import.meta.env.VITE_PEER_PORT ?? 443),
    path: (import.meta.env.VITE_PEER_PATH as string | undefined) ?? "/purikura",
    secure: import.meta.env.VITE_PEER_SECURE !== "false",
  };
}
