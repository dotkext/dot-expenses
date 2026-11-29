import { cn } from "@/lib/utils";

/** Plain progress bar for the desktop shell, independent of the web Radix tree. */
export function ProgressBar({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div
        className={cn("h-full rounded-full bg-primary transition-[width] duration-200", barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
