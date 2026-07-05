/**
 * Optional self-hosted signaling server (a plain PeerServer).
 *
 * The app works without this — it uses the free PeerJS cloud by default.
 * Run this if you want to control your own signaling (e.g. on Render /
 * Railway / Fly.io), then point the frontend at it with:
 *
 *   VITE_PEER_HOST=your-host.example.com
 *   VITE_PEER_PORT=443            (default 443)
 *   VITE_PEER_PATH=/purikura      (default /purikura)
 *   VITE_PEER_SECURE=true         (default true; "false" for local http)
 *
 * Local test: `npm install && npm start` in this folder, then run the app
 * with VITE_PEER_HOST=localhost VITE_PEER_PORT=9000 VITE_PEER_SECURE=false.
 *
 * Rooms live entirely in the peers — this server only relays signaling, so
 * there is no database and nothing to expire.
 */
import { PeerServer } from "peer";

const port = Number(process.env.PORT ?? 9000);

PeerServer({ port, path: "/purikura" }, () => {
  console.log(`purikura signaling server listening on :${port}/purikura`);
});
