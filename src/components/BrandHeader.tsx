import { Link } from "react-router-dom";
import { FUTARI_MODE } from "../lib/base";
import { BRAND_NAME } from "../lib/config";

export default function BrandHeader() {
  if (FUTARI_MODE) return <FutariBar />;
  return (
    <header className="flex items-center justify-between px-6 py-5 sm:px-10">
      <Link to="/" className="font-mono text-sm tracking-tight text-ink">
        {BRAND_NAME} <span className="text-pink-strong">♡</span>
      </Link>
    </header>
  );
}

/** Inside Futari: a slim bar back to the world (a full page load to Futari's root). */
function FutariBar() {
  return (
    <header
      className="flex items-center justify-between px-3 sm:px-8"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <button
        type="button"
        onClick={() => location.assign("/")}
        className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-full px-3 font-mono text-sm text-ink hover:bg-ink/5"
      >
        ← back to Futari
      </button>
      <span className="px-3 font-mono text-xs tracking-tight text-muted">
        {BRAND_NAME} <span className="text-pink-strong">♡</span>
      </span>
    </header>
  );
}
