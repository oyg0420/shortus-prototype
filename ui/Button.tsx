import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "hot" | "ghost";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-transform duration-200 hover:-translate-y-px disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  hot: "bg-hot text-white shadow-hot",
  ghost: "border border-line text-fg hover:bg-panel-2",
};

const sizes: Record<Size, string> = {
  md: "h-12 px-6 text-base",
  sm: "h-10 px-[18px] text-sm",
};

type StyleProps = { variant?: Variant; size?: Size };

export function buttonClass({ variant = "hot", size = "md" }: StyleProps = {}) {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

export function Button({ variant, size, className = "", ...props }: ComponentProps<"button"> & StyleProps) {
  return <button className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}

export function ButtonLink({ variant, size, className = "", ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}
