import type { ComponentProps } from "react";
import { cn } from "@/lib/class-names";
export function buttonClass(
  variant: "primary" | "outline" | "ghost" | "danger" = "primary",
) {
  return cn(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary"
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : variant === "outline"
        ? "border border-border bg-card text-foreground hover:bg-muted"
        : variant === "danger"
          ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );
}
export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
}) {
  return (
    <button
      type={type}
      className={cn(buttonClass(variant), className)}
      {...props}
    />
  );
}
