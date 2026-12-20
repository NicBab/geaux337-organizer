import {
  CalendarDays,
  Eye,
  Heart,
  MousePointerClick,
  Clock,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { OrganizerEvent } from "../events.types";
export function EventMetrics({
  events,
  preview,
  analytics = false,
}: {
  events: OrganizerEvent[];
  preview: boolean;
  analytics?: boolean;
}) {
  const sum = (key: "views" | "saves" | "ticket_clicks") =>
    events.reduce((total, event) => total + event[key], 0);
  const metrics = analytics
    ? [
        {
          label: "Event views",
          value: sum("views"),
          icon: Eye,
          tone: "text-brand bg-brand-soft",
        },
        {
          label: "Event saves",
          value: sum("saves"),
          icon: Heart,
          tone: "text-ember bg-ember/10",
        },
        {
          label: "Ticket link clicks",
          value: sum("ticket_clicks"),
          icon: MousePointerClick,
          tone: "text-bayou bg-bayou/10",
        },
        {
          label: "Published events",
          value: events.filter((e) => e.status === "published").length,
          icon: CalendarDays,
          tone: "text-cat-arts bg-cat-arts/10",
        },
      ]
    : [
        {
          label: "Published events",
          value: events.filter((e) => e.status === "published").length,
          icon: CalendarDays,
          tone: "text-brand bg-brand-soft",
        },
        {
          label: "In review",
          value: events.filter((e) => e.status === "pending_review").length,
          icon: Clock,
          tone: "text-amber-700 bg-amber-500/10 dark:text-amber-400",
        },
        {
          label: "Event views",
          value: sum("views"),
          icon: Eye,
          tone: "text-cat-arts bg-cat-arts/10",
        },
        {
          label: "Event saves",
          value: sum("saves"),
          icon: Heart,
          tone: "text-ember bg-ember/10",
        },
      ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
      {metrics.map(({ label, value, icon: Icon, tone }) => (
        <Card key={label} className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <p className="pt-1 text-[12px] font-medium text-muted-foreground sm:text-[13px]">
              {label}
            </p>
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-[-0.055em] sm:text-[32px] tabular">
            {preview ? value.toLocaleString("en-US") : "—"}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {preview ? "Sample catalog" : "Not connected"}
          </p>
        </Card>
      ))}
    </div>
  );
}
