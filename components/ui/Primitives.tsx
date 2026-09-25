import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12", className)}>
      {children}
    </div>
  );
}

export function SectionLabel({
  index,
  children,
  className,
}: {
  index?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("label flex items-center gap-3 text-muted", className)}>
      {index && (
        <span className="tnum text-accent" aria-hidden="true">
          [{index}]
        </span>
      )}
      <span>{children}</span>
      <span className="spec-leader" aria-hidden="true" />
    </p>
  );
}
