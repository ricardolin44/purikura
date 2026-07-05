import { AnimatePresence, motion } from "framer-motion";

/** White shutter flash. Bump `flashKey` to trigger a flash. */
export default function ShutterFlash({ flashKey }: { flashKey: number }) {
  return (
    <AnimatePresence>
      {flashKey > 0 && (
        <motion.div
          key={flashKey}
          initial={{ opacity: 0.95 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 bg-white"
        />
      )}
    </AnimatePresence>
  );
}
