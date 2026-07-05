import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { renderStrip } from "../features/compose/render";
import type { Filter, Shot, Template } from "../lib/types";

type Props = {
  template: Template;
  filter: Filter;
  shots: (Shot | null)[];
  className?: string;
};

/** Live-rendered strip preview (canvas → img), re-rendered when the filter changes. */
export default function StripPreview({ template, filter, shots, className = "" }: Props) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    renderStrip({ template, filter, shots, scale: 0.5 })
      .then((canvas) => {
        if (active) setSrc(canvas.toDataURL("image/png"));
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [template, filter, shots]);

  if (!src) {
    return (
      <div
        className={`aspect-[1/3] animate-pulse rounded-md bg-paper ${className}`}
        aria-hidden
      />
    );
  }

  return (
    <motion.img
      key={filter.id}
      initial={{ opacity: 0.6 }}
      animate={{ opacity: 1 }}
      src={src}
      alt={`Photo strip preview — ${template.name} theme, ${filter.name} filter`}
      className={`rounded-md shadow-xl ${className}`}
      draggable={false}
    />
  );
}
