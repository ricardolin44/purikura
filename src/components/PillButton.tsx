import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

type Variant = "primary" | "secondary";

const styles: Record<Variant, string> = {
  primary:
    "bg-ink text-cream hover:bg-black active:scale-[0.98] disabled:opacity-40",
  secondary:
    "border-2 border-ink/15 text-ink hover:border-ink/40 active:scale-[0.98] disabled:opacity-40",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-medium transition-all duration-150 select-none";

type Props = {
  variant?: Variant;
  to?: string;
  children: ReactNode;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export default function PillButton({
  variant = "primary",
  to,
  children,
  className = "",
  ...rest
}: Props) {
  const cls = `${base} ${styles[variant]} ${className}`;
  if (to) {
    return (
      <Link to={to} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}
