import BrandHeader from "../components/BrandHeader";

/** Placeholder — the solo booth flow lands in Phase 1. */
export default function Booth() {
  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 items-center justify-center pb-24 text-muted">
        the booth is warming up…
      </main>
    </div>
  );
}
