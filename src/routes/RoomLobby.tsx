import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";

/** Room codes use this alphabet (no 0/O/1/I/L) — see protocol.ts. */
const CODE_PATTERN = /^[2-9A-HJKMNP-Z]{5}$/;

/** Choose: open a new room (host) or join your person's room by code. */
export default function RoomLobby() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  function join() {
    const cleaned = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!CODE_PATTERN.test(cleaned)) {
      setError(true);
      return;
    }
    navigate(`/room/${cleaned}`);
  }

  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 pb-24 text-center">
        <div>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            the <span className="text-pink-strong">together</span> booth
          </h1>
          <p className="mt-3 max-w-sm text-muted">
            one of you opens a room, the other joins with the code — then every
            photo holds you both.
          </p>
        </div>

        <PillButton to="/room/new">open a new room</PillButton>

        <div className="flex w-full max-w-xs items-center gap-3 text-muted">
          <span className="h-px flex-1 bg-ink/10" />
          <span className="font-mono text-xs">or</span>
          <span className="h-px flex-1 bg-ink/10" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            join();
          }}
          className="flex flex-col items-center gap-3"
        >
          <label htmlFor="room-code" className="font-mono text-xs text-muted">
            got a code from your person?
          </label>
          <input
            id="room-code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase().slice(0, 5));
              setError(false);
            }}
            placeholder="ABC12"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={5}
            className={`w-48 rounded-2xl border-2 bg-white/70 px-4 py-3 text-center font-mono text-2xl tracking-[0.3em] uppercase outline-none transition-colors placeholder:text-ink/20 ${
              error ? "border-pink-strong" : "border-ink/15 focus:border-ink/50"
            }`}
          />
          {error && (
            <p className="font-mono text-xs text-pink-strong">
              codes are 5 letters/numbers — double-check with your person?
            </p>
          )}
          <PillButton variant="secondary" onClick={join}>
            join their room →
          </PillButton>
        </form>
      </main>
    </div>
  );
}
