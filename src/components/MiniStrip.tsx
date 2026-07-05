/**
 * A tiny, div-based photo-strip illustration.
 * Used for landing decoration and theme picker cards (no canvas needed).
 */
type Props = {
  paper: string;
  photo?: string;
  className?: string;
  photoCount?: number;
};

export default function MiniStrip({
  paper,
  photo = "#FFFFFF",
  className = "",
  photoCount = 4,
}: Props) {
  return (
    <div
      className={`flex flex-col rounded-[3px] p-[9%] pb-[16%] gap-[7%] shadow-md ${className}`}
      style={{ backgroundColor: paper, aspectRatio: "1 / 3" }}
      aria-hidden
    >
      {Array.from({ length: photoCount }).map((_, i) => (
        <div
          key={i}
          className="w-full flex-1 rounded-[2px]"
          style={{ backgroundColor: photo }}
        />
      ))}
    </div>
  );
}
