import type { EventStatus } from "../events.types";
import { cn } from "@/lib/class-names";
const statusConfig: Record<
  EventStatus,
  { label: string; className: string; dot: string }
> = {
  draft: {
    label: "Draft",
    className: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  pending_review: {
    label: "In review",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  published: {
    label: "Published",
    className: "bg-bayou/10 text-bayou",
    dot: "bg-bayou",
  },
  rejected: {
    label: "Rejected",
    className: "bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
  passed: {
    label: "Passed",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  archived: {
    label: "Archived",
    className: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  unpublished: {
    label: "Unpublished",
    className: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
};
export function EventStatusBadge({ status }: { status: EventStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
        config.className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
