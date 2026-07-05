import { motion } from "framer-motion";
import type { Template } from "../lib/types";
import MiniStrip from "./MiniStrip";

type Props = {
  template: Template;
  selected: boolean;
  onSelect: () => void;
};

export default function ThemeCard({ template, selected, onSelect }: Props) {
  const accent = template.footer.textColor;
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      className="flex flex-col items-center gap-3 rounded-3xl bg-white/70 p-5 pb-4 shadow-sm transition-shadow hover:shadow-md"
      style={selected ? { boxShadow: `0 0 0 3px ${accent}` } : undefined}
      aria-pressed={selected}
    >
      <MiniStrip
        paper={template.frame.backgroundColor}
        photo={template.frame.accentColor}
        photoCount={template.photoCount}
        className="w-16"
      />
      <span
        className="font-mono text-sm lowercase"
        style={{ color: selected ? accent : undefined }}
      >
        {template.name}
      </span>
    </motion.button>
  );
}
