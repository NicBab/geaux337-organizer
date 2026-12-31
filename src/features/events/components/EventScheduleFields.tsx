import { Button } from "@/components/ui/Button";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { EventLocationFields } from "./EventLocationFields";
import type { EventFormValues, LocationSuggestion } from "../events.types";
type Props = {
  values: EventFormValues;
  editable: boolean;
  onSelectLocation: (suggestion: LocationSuggestion) => void;
  organizationId: string;
  errors: Partial<Record<keyof EventFormValues, string>>;
  onChange: <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => void;
};
export function EventScheduleFields({
  values,
  errors,
  onChange,
  editable,
  onSelectLocation,
  organizationId,
}: Props) {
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
        <label className="mb-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            disabled={!editable}
            checked={values.schedule.length > 0}
            onChange={(e) => {
              if (e.target.checked)
                onChange("schedule", [
                  { startLocal: values.startLocal, endLocal: values.endLocal },
                ]);
              else {
                if (
                  values.schedule.length > 1 &&
                  !window.confirm(
                    "Keep only the first time slot? The other time slots will be removed when you save.",
                  )
                )
                  return;
                onChange("startLocal", values.schedule[0]?.startLocal ?? "");
                onChange("endLocal", values.schedule[0]?.endLocal ?? "");
                onChange("schedule", []);
              }
            }}
          />
          Multi-day / multi-time event
        </label>
        {values.schedule.length ? (
          <MultipleTimeFields
            values={values}
            errors={errors}
            onChange={onChange}
            editable={editable}
          />
        ) : (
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
        )}
      </Card>
      <EventLocationFields
        values={values}
        errors={errors}
        onChange={onChange}
        editable={editable}
        onSelectLocation={onSelectLocation}
        organizationId={organizationId}
      />
    </>
  );
}

function nextDate(value: string) {
  if (!value) return "";
  const day = new Date(value.slice(0, 10) + "T12:00:00Z");
  if (!Number.isFinite(day.getTime())) return "";
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10) + value.slice(10);
}
function MultipleTimeFields({
  values,
  errors,
  onChange,
  editable,
}: Pick<Props, "values" | "errors" | "onChange" | "editable">) {
  const slots = values.schedule;
  const canAdd = editable && slots.length < 31;
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        One listing with multiple showtimes on the same day or across
        consecutive days. Enter times in chronological order.
      </p>
      {slots.map((slot, index) => {
        const date = slot.startLocal.slice(0, 10);
        const lastOnDay = slots[index + 1]?.startLocal.slice(0, 10) !== date;
        const canAddTime =
          canAdd &&
          !!slot.startLocal &&
          !!slot.endLocal &&
          slot.endLocal.slice(0, 10) === date &&
          lastOnDay;
        return (
          <div key={index} className="rounded-xl border border-border p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium">Time slot {index + 1}</span>
              {slots.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!editable}
                  onClick={() =>
                    onChange(
                      "schedule",
                      slots.filter((_, i) => i !== index),
                    )
                  }
                >
                  Remove
                </Button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["startLocal", "endLocal"] as const).map((key) => (
                <div key={key} className="min-w-0">
                  <Label htmlFor={`schedule-${index}-${key}`}>
                    {key === "startLocal" ? "Starts" : "Ends"}
                  </Label>
                  <Input
                    id={`schedule-${index}-${key}`}
                    type="datetime-local"
                    value={slot[key]}
                    disabled={!editable}
                    onChange={(e) =>
                      onChange(
                        "schedule",
                        slots.map((slot, i) =>
                          i === index
                            ? { ...slot, [key]: e.target.value }
                            : slot,
                        ),
                      )
                    }
                    className="mt-2 h-11 min-w-0 rounded-xl bg-background"
                  />
                </div>
              ))}
            </div>
            {lastOnDay && (
              <Button
                className="mt-3"
                type="button"
                variant="outline"
                disabled={!canAddTime}
                onClick={() =>
                  onChange("schedule", [
                    ...slots.slice(0, index + 1),
                    { startLocal: slot.endLocal, endLocal: "" },
                    ...slots.slice(index + 1),
                  ])
                }
              >
                + Add time this day
              </Button>
            )}
          </div>
        );
      })}
      {errors.schedule && (
        <p role="alert" className="text-xs text-destructive">
          {errors.schedule}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={
          !canAdd || !slots.at(-1)?.startLocal || !slots.at(-1)?.endLocal
        }
        onClick={() => {
          const last = slots.at(-1)!;
          onChange("schedule", [
            ...slots,
            {
              startLocal: nextDate(last.startLocal),
              endLocal: nextDate(last.endLocal),
            },
          ]);
        }}
      >
        + Add next day
      </Button>
      {slots.length >= 31 && (
        <p className="text-xs text-muted-foreground">
          Maximum 31 time slots per event.
        </p>
      )}
    </div>
  );
}
