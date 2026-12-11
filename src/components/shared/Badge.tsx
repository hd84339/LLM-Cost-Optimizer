import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "accent"
  | "illustrative"
  | "success"
  | "neutral";

interface BadgeProps {
  readonly children: ReactNode;
  readonly variant?: BadgeVariant;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "border-slate-700 bg-slate-800/80 text-slate-200",
  accent: "border-blue-500/35 bg-blue-500/10 text-blue-300",
  illustrative: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  success: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  neutral: "border-slate-800 bg-slate-900 text-slate-300",
};

export function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

