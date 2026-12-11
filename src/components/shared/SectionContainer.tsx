import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionContainerProps {
  readonly id?: string;
  readonly eyebrow?: string;
  readonly title?: string;
  readonly headingAs?: "h1" | "h2";
  readonly description?: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly containerClassName?: string;
  readonly headerAction?: ReactNode;
}

export function SectionContainer({
  id,
  eyebrow,
  title,
  headingAs = "h2",
  description,
  children,
  className,
  containerClassName,
  headerAction,
}: SectionContainerProps) {
  const headingId = id && title ? `${id}-heading` : undefined;
  const HeadingTag = headingAs;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "scroll-mt-20 border-b border-slate-800/70 py-16 sm:py-20",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8",
          containerClassName,
        )}
      >
        {(eyebrow || title || description) && (
          <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 md:flex-row md:items-end">
            <div className="max-w-2xl">
              {eyebrow && (
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400">
                  {eyebrow}
                </p>
              )}
              {title && (
                <HeadingTag
                  id={headingId}
                  className="mt-2 text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl"
                >
                  {title}
                </HeadingTag>
              )}
              {description && (
                <p className="mt-3 text-base leading-relaxed text-slate-300">
                  {description}
                </p>
              )}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
