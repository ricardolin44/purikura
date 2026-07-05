import { motion } from "framer-motion";
import BrandHeader from "../components/BrandHeader";
import MiniStrip from "../components/MiniStrip";
import PillButton from "../components/PillButton";

const float = (delay: number) => ({
  animate: { y: [0, -10, 0] },
  transition: { duration: 5, repeat: Infinity, ease: "easeInOut" as const, delay },
});

export default function Landing() {
  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />

      <main className="relative flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        {/* decorative floating strips */}
        <motion.div
          className="absolute left-[8%] top-[14%] hidden w-20 -rotate-12 lg:block"
          {...float(0)}
        >
          <MiniStrip paper="#F9DCE7" />
        </motion.div>
        <motion.div
          className="absolute right-[9%] top-[22%] hidden w-16 rotate-6 lg:block"
          {...float(1.6)}
        >
          <MiniStrip paper="#DCE7F8" />
        </motion.div>
        <motion.div
          className="absolute bottom-[16%] left-[16%] hidden w-14 rotate-[9deg] lg:block"
          {...float(0.8)}
        >
          <MiniStrip paper="#DCEFE5" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="max-w-3xl font-display text-5xl leading-[1.08] font-semibold sm:text-7xl"
        >
          take <span className="text-pink-strong">cute</span> photos,
          <br />
          <span className="text-blue-strong">together</span> — anywhere.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.8, delay: 0.1 }}
          className="mt-6 max-w-md text-lg text-muted"
        >
          a tiny photobooth for two — snap a strip, style it, print it. made
          with long-distance date nights in mind.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.8, delay: 0.2 }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <PillButton to="/booth">open the photobooth</PillButton>
          <PillButton to="/room/new" variant="secondary">
            take photos together
            <span className="font-mono text-xs text-muted">soon</span>
          </PillButton>
        </motion.div>
      </main>

      <footer className="pb-6 text-center font-mono text-xs text-muted">
        your photos never leave your device ♡
      </footer>
    </div>
  );
}
