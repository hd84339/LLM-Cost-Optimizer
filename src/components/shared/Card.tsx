import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly children: ReactNode;
  readonly elevated?: boolean;
}

export function Card({
  children,
  elevated = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800/90 shadow-sm",
        elevated ? "bg-[#101a33]/90" : "bg-[#0b1224]/95",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardSlotProps extends HTMLAttributes<HTMLDivElement> {
  readonly children: ReactNode;
}

export function CardHeader({ children, className, ...props }: CardSlotProps) {
  return (
    <div className={cn("p-6 pb-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { readonly children: ReactNode }) {
  return (
    <h3
      className={cn(
        "text-lg font-semibold tracking-tight text-slate-50",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement> & { readonly children: ReactNode }) {
  return (
    <p
      className={cn("mt-1.5 text-sm leading-relaxed text-slate-400", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ children, className, ...props }: CardSlotProps) {
  return (
    <div className={cn("p-6 pt-3", className)} {...props}>
      {children}
    </div>
  );
}

