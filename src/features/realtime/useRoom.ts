import { useCallback, useEffect, useRef, useState } from "react";
import Peer from "peerjs";
import type { DataConnection, MediaConnection } from "peerjs";
import { makeRoomCode, parseRoomCode, peerOptions, roomPeerId, type RoomMessage } from "./protocol";

export type RoomPhase =
  | "camera" // acquiring the local webcam
  | "camera-error"
  | "signaling" // connecting to the peer server
  | "waiting" // host: room open, no partner yet
  | "joining" // guest: connecting to the host
  | "connected"
  | "not-found" // guest: no room with that code
  | "disconnected" // guest: had a partner, lost them
  | "error";

type Listener = (msg: RoomMessage) => void;

/**
 * Owns the whole together-mode connection: webcam, PeerJS peer, the data
 * channel, and the two-way video call. The host's peer id encodes the room
 * code, the guest dials it directly.
 *
 * A host may bring its own code (`/room/new?code=XXXXX`, used by Futari, which
 * invites the partner with that code); anything invalid falls back to a random one.
 */
export function useRoom(codeParam: string, hostCode?: string | null) {
  const isHost = codeParam.toLowerCase() === "new";
  const [code] = useState(() =>
    isHost ? (parseRoomCode(hostCode) ?? makeRoomCode()) : codeParam.toUpperCase(),
  );
  const [phase, setPhase] = useState<RoomPhase>("camera");
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [attempt, setAttempt] = useState(0);

  const connRef = useRef<DataConnection | null>(null);
  const listenersRef = useRef(new Set<Listener>());
  const pendingRef = useRef<RoomMessage[]>([]);

  useEffect(() => {
    let disposed = false;
    let peer: Peer | null = null;
    let stream: MediaStream | null = null;
    let call: MediaConnection | null = null;

    const deliver = (msg: RoomMessage) => {
      if (listenersRef.current.size === 0) {
        pendingRef.current.push(msg);
      } else {
        listenersRef.current.forEach((fn) => fn(msg));
      }
    };

    const bindConn = (conn: DataConnection) => {
      connRef.current = conn;
      conn.on("data", (data) => {
        if (!disposed) deliver(data as RoomMessage);
      });
      conn.on("close", () => {
        if (disposed) return;
        connRef.current = null;
        setRemoteStream(null);
        // the host keeps the room open so the guest can come back
        setPhase(isHost ? "waiting" : "disconnected");
      });
      conn.on("error", () => {
        if (!disposed) setPhase(isHost ? "waiting" : "disconnected");
      });
    };

    const createPeer = (idRetries: number) => {
      peer = isHost ? new Peer(roomPeerId(code), peerOptions()) : new Peer(peerOptions());

      peer.on("open", () => {
        if (disposed) return;
        if (isHost) {
          setPhase("waiting");
          return;
        }
        setPhase("joining");
        const conn = peer!.connect(roomPeerId(code), { reliable: true });
        conn.on("open", () => {
          if (disposed) return;
          bindConn(conn);
          setPhase("connected");
        });
        call = peer!.call(roomPeerId(code), stream!);
        call.on("stream", (rs) => {
          if (!disposed) setRemoteStream(rs);
        });
      });

      if (isHost) {
        peer.on("connection", (conn) => {
          conn.on("open", () => {
            if (disposed) return;
            bindConn(conn);
            setPhase("connected");
          });
        });
        peer.on("call", (incoming) => {
          if (disposed) return;
          call = incoming;
          incoming.answer(stream!);
          incoming.on("stream", (rs) => {
            if (!disposed) setRemoteStream(rs);
          });
        });
      }

      peer.on("error", (err) => {
        if (disposed) return;
        const type = (err as { type?: string }).type;
        if (type === "unavailable-id" && idRetries > 0) {
          // usually a StrictMode remount racing the server releasing our id
          setTimeout(() => {
            if (!disposed) {
              peer?.destroy();
              createPeer(idRetries - 1);
            }
          }, 1200);
          return;
        }
        if (type === "peer-unavailable") {
          setPhase("not-found");
          return;
        }
        setPhase("error");
      });

      // signaling-server drop ≠ peer connection drop; just dial back in
      peer.on("disconnected", () => {
        if (!disposed) peer?.reconnect();
      });
    };

    (async () => {
      setPhase("camera");
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
      } catch {
        if (!disposed) setPhase("camera-error");
        return;
      }
      if (disposed) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      setLocalStream(stream);
      setPhase("signaling");
      createPeer(3);
    })();

    return () => {
      disposed = true;
      connRef.current?.close();
      connRef.current = null;
      call?.close();
      peer?.destroy();
      stream?.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
      setRemoteStream(null);
    };
  }, [code, isHost, attempt]);

  const send = useCallback((msg: RoomMessage) => {
    connRef.current?.send(msg);
  }, []);

  const subscribe = useCallback((fn: Listener) => {
    listenersRef.current.add(fn);
    const backlog = pendingRef.current;
    pendingRef.current = [];
    backlog.forEach((msg) => fn(msg));
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  /** Tear everything down and dial again (guest reconnect). */
  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  return { isHost, code, phase, localStream, remoteStream, send, subscribe, retry };
}
