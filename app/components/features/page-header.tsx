import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid min-w-0 gap-2">
          {eyebrow && (
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.04em] text-foreground sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h1>
          {description && (
            <div className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {description}
            </div>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
