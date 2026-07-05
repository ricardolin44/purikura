import { templates } from "../../data/templates";
import { useBoothStore } from "../../store/boothStore";
import PillButton from "../PillButton";
import ThemeCard from "../ThemeCard";

export default function ThemeStep({ onNext }: { onNext: () => void }) {
  const templateId = useBoothStore((s) => s.templateId);
  const setTemplate = useBoothStore((s) => s.setTemplate);

  return (
    <div className="flex flex-col items-center gap-8 px-6 text-center">
      <div>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          pick a <span className="text-pink-strong">theme</span>
        </h1>
        <p className="mt-3 text-muted">your strip, your color.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {templates.map((template) => (
          <ThemeCard
            key={template.id}
            template={template}
            selected={template.id === templateId}
            onSelect={() => setTemplate(template.id, template.photoCount)}
          />
        ))}
      </div>

      <PillButton onClick={onNext} disabled={!templateId}>
        to the camera →
      </PillButton>
    </div>
  );
}
