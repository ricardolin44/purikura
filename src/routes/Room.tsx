import BrandHeader from "../components/BrandHeader";
import PillButton from "../components/PillButton";

/** Placeholder — together mode (WebRTC rooms) arrives in Phase 2. */
export default function Room() {
  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pb-24 text-center">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          together mode is <span className="text-pink-strong">coming soon</span>
        </h1>
        <p className="max-w-sm text-muted">
          real-time photo strips with your favorite person are on the way. for
          now, the solo booth is all yours.
        </p>
        <PillButton to="/booth">open the photobooth</PillButton>
      </main>
    </div>
  );
}
