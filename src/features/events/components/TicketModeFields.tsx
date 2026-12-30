import { CalendarCheck, ExternalLink, Ticket, Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/class-names";
import type { EventFormValues, TicketMode } from "../events.types";
type Props = {
  values: EventFormValues;
  errors: Partial<Record<keyof EventFormValues, string>>;
  onChange: <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => void;
};
const options = [
  {
    mode: "none",
    title: "No tickets required",
    description: "Confirmed free admission.",
    icon: CalendarCheck,
  },
  {
    mode: "at_door",
    title: "Pay at the door",
    description:
      "Admission is collected at the venue; no online ticket link needed.",
    icon: Ticket,
  },
  {
    mode: "unknown",
    title: "Admission unconfirmed",
    description:
      "Display price or admission details as unconfirmed until known.",
    icon: Info,
  },
  {
    mode: "external",
    title: "External ticketing",
    description: "Link attendees to your existing ticket provider.",
    icon: ExternalLink,
  },
  {
    mode: "native",
    title: "Geaux337 ticketing",
    description: "Limited spots and in-app ticket purchases.",
    icon: Ticket,
  },
] satisfies {
  mode: TicketMode;
  title: string;
  description: string;
  icon: typeof Ticket;
}[];
export function TicketModeFields({ values, errors, onChange }: Props) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-[17px] font-semibold tracking-tight">Ticketing</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Choose how attendees will secure their spot.
      </p>
      <fieldset className="mt-5 space-y-2.5">
        <legend className="sr-only">Ticketing mode</legend>
        {options.map(({ mode, title, description, icon: Icon }) => (
          <label
            key={mode}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
              values.ticket_mode === mode
                ? "border-brand/70 bg-brand-soft"
                : "border-border hover:bg-muted/50",
            )}
          >
            <input
              type="radio"
              name="ticket-mode"
              value={mode}
              checked={values.ticket_mode === mode}
              onChange={() => onChange("ticket_mode", mode)}
              className="mt-1 accent-[hsl(var(--brand))]"
            />
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
                {title}
                {mode === "native" && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                    Future release
                  </span>
                )}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      {values.ticket_mode === "external" && (
        <div className="mt-5 space-y-4">
          <div>
            <Label htmlFor="ticket-url">
              Ticket purchase URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="ticket-url"
              type="url"
              value={values.ticket_url}
              onChange={(e) => onChange("ticket_url", e.target.value)}
              placeholder="https://your-ticket-provider.com/event"
              className="mt-2 h-11 rounded-xl bg-background"
              aria-invalid={!!errors.ticket_url}
            />
            {errors.ticket_url && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.ticket_url}
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted-foreground">
              The consumer will open your existing ticket website.
            </p>
          </div>
          <div>
            <Label htmlFor="external-price">Starting price ($)</Label>
            <Input
              id="external-price"
              type="number"
              min="0"
              step="0.01"
              value={values.price}
              onChange={(e) => onChange("price", e.target.value)}
              placeholder="Unknown if blank"
              className="mt-2 h-11 max-w-[220px] rounded-xl bg-background"
              aria-invalid={!!errors.price}
            />
            {errors.price && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.price}
              </p>
            )}
          </div>
        </div>
      )}
      {(values.ticket_mode === "at_door" ||
        values.ticket_mode === "unknown") && (
        <div className="mt-5">
          <Label htmlFor="admission-price">Admission price ($)</Label>
          <Input
            id="admission-price"
            type="number"
            min="0.01"
            step="0.01"
            value={values.price}
            onChange={(e) => onChange("price", e.target.value)}
            placeholder="Unknown if blank"
            className="mt-2 h-11 max-w-[220px] rounded-xl bg-background"
            aria-invalid={!!errors.price}
          />
          {errors.price && (
            <p role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.price}
            </p>
          )}
        </div>
      )}
      {values.ticket_mode === "native" && (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="capacity">
                Available spots <span className="text-destructive">*</span>
              </Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                step="1"
                value={values.capacity}
                onChange={(e) => onChange("capacity", e.target.value)}
                placeholder="12"
                className="mt-2 h-11 rounded-xl bg-background"
                aria-invalid={!!errors.capacity}
              />
              {errors.capacity && (
                <p role="alert" className="mt-1.5 text-xs text-destructive">
                  {errors.capacity}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="native-price">Price per spot ($)</Label>
              <Input
                id="native-price"
                type="number"
                min="0"
                step="0.01"
                value={values.price}
                onChange={(e) => onChange("price", e.target.value)}
                placeholder="25.00"
                className="mt-2 h-11 rounded-xl bg-background"
                aria-invalid={!!errors.price}
              />
              {errors.price && (
                <p role="alert" className="mt-1.5 text-xs text-destructive">
                  {errors.price}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="max-per-order">Maximum tickets per order</Label>
            <Input
              id="max-per-order"
              type="number"
              min="1"
              max="100"
              step="1"
              value={values.max_per_order}
              onChange={(event) =>
                onChange("max_per_order", event.target.value)
              }
              aria-invalid={!!errors.max_per_order}
              className="mt-2 h-11 max-w-[220px] rounded-xl bg-background"
            />
            {errors.max_per_order && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.max_per_order}
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted-foreground">
              Checkout will also be limited to remaining spots.
            </p>
          </div>
          <div className="mt-4 flex gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Native payments and organizer payouts will require Stripe Connect.
            You can preview capacity and pricing now, but cannot publish a
            native-ticket event.
          </div>
        </div>
      )}
    </Card>
  );
}
