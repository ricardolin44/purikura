import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import BrandHeader from "../components/BrandHeader";
import CaptureStep from "../components/booth/CaptureStep";
import ReviewStep from "../components/booth/ReviewStep";
import { getTemplate, templates } from "../data/templates";
import { useBoothStore } from "../store/boothStore";

// the theme is tried on inside the capture step, so there's no separate theme screen
type Step = "capture" | "review";

export default function Booth() {
  const navigate = useNavigate();
  const { templateId, shots, clearShots, setTemplate } = useBoothStore();
  const template = getTemplate(templateId);

  // start on the first theme so the camera opens already wearing one
  useEffect(() => {
    if (!getTemplate(templateId)) setTemplate(templates[0].id, templates[0].photoCount);
  }, [templateId, setTemplate]);

  const complete =
    !!template &&
    shots.length === template.photoCount &&
    shots.every((shot) => shot !== null);

  // returning from /result with a full strip drops you at review, not the camera
  const [step, setStep] = useState<Step>(complete ? "review" : "capture");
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
            {step === "capture" && template && (
              <CaptureStep
                template={template}
                slots={captureSlots.length > 0 ? captureSlots : emptySlots}
                onDone={() => {
                  setPendingSlots(null);
                  setStep("review");
                }}
                onBack={
                  pendingSlots
                    ? () => {
                        setPendingSlots(null);
                        setStep("review");
                      }
                    : undefined
                }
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
