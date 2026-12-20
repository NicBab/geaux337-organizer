import type { ComponentProps } from "react";
import { cn } from "@/lib/class-names";
export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-2xl border border-border bg-card shadow-[0_1px_3px_rgba(20,16,12,0.025)]",
        className,
      )}
      {...props}
    />
  );
}
