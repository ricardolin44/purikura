import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import BrandHeader from "../components/BrandHeader";
import CaptureStep from "../components/booth/CaptureStep";
import ReviewStep from "../components/booth/ReviewStep";
import ThemeStep from "../components/booth/ThemeStep";
import { getTemplate } from "../data/templates";
import { useBoothStore } from "../store/boothStore";

type Step = "theme" | "capture" | "review";

export default function Booth() {
  const navigate = useNavigate();
  const { templateId, shots, clearShots } = useBoothStore();
  const template = getTemplate(templateId);

  const complete =
    !!template &&
    shots.length === template.photoCount &&
    shots.every((shot) => shot !== null);

  // returning from /result with a full strip drops you at review, not theme
  const [step, setStep] = useState<Step>(complete ? "review" : "theme");
  const [pendingSlots, setPendingSlots] = useState<number[] | null>(null);

  const emptySlots = shots
    .map((shot, i) => (shot === null ? i : -1))
    .filter((i) => i >= 0);
  const captureSlots = pendingSlots ?? emptySlots;

  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 flex-col justify-center pb-16 pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {step === "theme" && <ThemeStep onNext={() => setStep("capture")} />}

            {step === "capture" && template && (
              <CaptureStep
                template={template}
                slots={captureSlots.length > 0 ? captureSlots : emptySlots}
                onDone={() => {
                  setPendingSlots(null);
                  setStep("review");
                }}
                onBack={() => {
                  setPendingSlots(null);
                  setStep("theme");
                }}
              />
            )}

            {step === "review" && template && (
              <ReviewStep
                template={template}
                onRetakeSlot={(i) => {
                  setPendingSlots([i]);
                  setStep("capture");
                }}
                onRetakeAll={() => {
                  clearShots();
                  setPendingSlots(null);
                  setStep("capture");
                }}
                onConfirm={() => navigate("/result")}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
