import { CalendarDays, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { CITIES } from "../event-categories";
import type { EventFormValues } from "../events.types";
type Props = {
  values: EventFormValues;
  errors: Partial<Record<keyof EventFormValues, string>>;
  onChange: <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => void;
};
export function EventScheduleFields({ values, errors, onChange }: Props) {
  return (
    <>
      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Date &amp; time
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Central time · America/Chicago
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <Label htmlFor="event-start">
              Starts <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-start"
              type="datetime-local"
              value={values.startLocal}
              onChange={(e) => onChange("startLocal", e.target.value)}
              aria-invalid={!!errors.startLocal}
              className="mt-2 h-11 min-w-0 rounded-xl bg-background"
            />
            {errors.startLocal && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.startLocal}
              </p>
            )}
          </div>
          <div className="min-w-0">
            <Label htmlFor="event-end">
              Ends <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-end"
              type="datetime-local"
              value={values.endLocal}
              onChange={(e) => onChange("endLocal", e.target.value)}
              aria-invalid={!!errors.endLocal}
              className="mt-2 h-11 min-w-0 rounded-xl bg-background"
            />
            {errors.endLocal && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.endLocal}
              </p>
            )}
          </div>
        </div>
      </Card>
      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
            <MapPin className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight">
              Location
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Where attendees should go.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <Label htmlFor="event-venue">
              Venue name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-venue"
              value={values.venue_name}
              onChange={(e) => onChange("venue_name", e.target.value)}
              placeholder="e.g. Your studio or venue"
              aria-invalid={!!errors.venue_name}
              className="mt-2 h-11 rounded-xl bg-background"
            />
            {errors.venue_name && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.venue_name}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="event-address">
              Street address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-address"
              value={values.address}
              onChange={(e) => onChange("address", e.target.value)}
              placeholder="Street address"
              aria-invalid={!!errors.address}
              className="mt-2 h-11 rounded-xl bg-background"
            />
            {errors.address && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.address}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="event-city">City</Label>
            <div className="mt-2">
              <Select
                id="event-city"
                value={values.city}
                onChange={(e) => onChange("city", e.target.value)}
              >
                {CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.label}, LA
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
}
