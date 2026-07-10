import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { renderStripImage } from "../features/compose/render";
import type { Filter, Shot, Template } from "../lib/types";

type Props = {
  template: Template;
  filter: Filter;
  shots: (Shot | null)[];
  className?: string;
};

/** Live-rendered strip preview (cached canvas → img), re-rendered when the
 * filter or shots change. Keeps the current image on screen while the next
 * one renders, so filter changes cross-fade instead of flashing a skeleton. */
export default function StripPreview({ template, filter, shots, className = "" }: Props) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    renderStripImage({ template, filter, shots, scale: 0.5 })
      .then((url) => {
        if (active) setSrc(url);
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      src={src}
      alt={`Photo strip preview — ${template.name} theme, ${filter.name} filter`}
      className={`rounded-md shadow-xl ${className}`}
      draggable={false}
    />
  );
}
