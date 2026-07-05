import { AnimatePresence, motion } from "framer-motion";

/** Big animated 3-2-1 number, shown over the camera preview. */
export default function Countdown({ count }: { count: number | null }) {
  return (
    <AnimatePresence>
      {count !== null && (
        <motion.div
          key={count}
          initial={{ opacity: 0, scale: 1.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.7 }}
          transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span
            className="font-display text-9xl font-bold text-white"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.35)" }}
          >
            {count}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
