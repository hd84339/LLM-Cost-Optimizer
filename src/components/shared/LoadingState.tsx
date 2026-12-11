import { cn } from "@/lib/utils";

export function Spinner({
  className,
  label = "Loading",
}: {
  readonly className?: string;
  readonly label?: string;
}) {
  return (
    <span role="status" aria-label={label} className="inline-flex items-center">
      <span
        className={cn(
          "h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-blue-400",
          className,
        )}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function SkeletonBlock({ className }: { readonly className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-slate-800/80", className)}
    />
  );
}

export function LoadingCard({
  title = "Preparing analysis workspace",
}: {
  readonly title?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-slate-800 bg-[#0b1224] p-6"
    >
      <div className="flex items-center gap-3">
        <Spinner label={title} />
        <p className="text-sm font-medium text-slate-200">{title}</p>
      </div>
      <div className="mt-5 space-y-3">
        <SkeletonBlock className="h-4 w-3/4" />
        <SkeletonBlock className="h-4 w-1/2" />
        <SkeletonBlock className="h-24 w-full" />
      </div>
    </div>
  );
}

