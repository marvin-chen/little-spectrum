import { cn } from "@/lib/cn";

export function BrandMark({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className={cn("shrink-0", className)}>
      <g opacity="0.9">
        <circle cx="20" cy="11.5" r="7.5" fill="#ff7a59" />
        <circle cx="27.4" cy="15.8" r="7.5" fill="#f2a93b" />
        <circle cx="27.4" cy="24.2" r="7.5" fill="#4fb37a" />
        <circle cx="20" cy="28.5" r="7.5" fill="#4f8cff" />
        <circle cx="12.6" cy="24.2" r="7.5" fill="#8b6cf0" />
        <circle cx="12.6" cy="15.8" r="7.5" fill="#f26b8a" />
      </g>
      <circle cx="20" cy="20" r="5" fill="var(--color-canvas, #f5f1ea)" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark />
      <span className="font-display text-title-3 font-semibold tracking-tight lowercase text-ink">Little Spectrum</span>
    </span>
  );
}
