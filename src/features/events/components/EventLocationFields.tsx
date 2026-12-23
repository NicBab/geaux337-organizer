"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { CITIES } from "../event-categories";
import { useLocationSearch } from "../hooks/useLocationSearch";
import type { EventFormValues, LocationSuggestion } from "../events.types";

const EventLocationMap = dynamic(() => import("./EventLocationMap"), {
  ssr: false,
  loading: () => <p className="text-xs text-muted-foreground">Loading map…</p>,
});
type Props = {
  values: EventFormValues;
  errors: Partial<Record<keyof EventFormValues, string>>;
  onChange: <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => void;
  editable: boolean;
  onSelectLocation: (location: LocationSuggestion) => void;
  organizationId: string;
};
export function EventLocationFields({
  values,
  errors,
  onChange,
  editable,
  onSelectLocation,
  organizationId,
}: Props) {
  const [searching, setSearching] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const search = useLocationSearch(
    values.address,
    values.city,
    editable && searching && !values.location,
    organizationId,
  );
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
          <MapPin className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Location</h2>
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
          <Label htmlFor="event-city">City</Label>
          <Select
            id="event-city"
            value={values.city}
            onChange={(e) => {
              onChange("city", e.target.value);
              setMapOpen(false);
              setSearching(true);
            }}
            className="mt-2"
          >
            {CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.label}, LA
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="event-address">
            Street address <span className="text-destructive">*</span>
          </Label>
          <Input
            id="event-address"
            value={values.address}
            onChange={(e) => {
              onChange("address", e.target.value);
              setSearching(true);
              setMapOpen(false);
            }}
            placeholder="Street address"
            autoComplete="off"
            maxLength={300}
            aria-invalid={!!errors.address}
            className="mt-2 h-11 rounded-xl bg-background"
          />
          {errors.address && (
            <p role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.address}
            </p>
          )}
          {search.loading && (
            <p role="status" className="mt-2 text-xs text-muted-foreground">
              Finding addresses…
            </p>
          )}
          {search.error && (
            <div role="status" className="mt-2 text-xs text-muted-foreground">
              {search.error}{" "}
              <button
                type="button"
                className="text-brand underline"
                onClick={search.retry}
              >
                Retry
              </button>
            </div>
          )}
          {search.empty && (
            <p role="status" className="mt-2 text-xs text-muted-foreground">
              No matching street address. Check the city or place the pin
              manually.
            </p>
          )}
          {!!search.locations.length && (
            <ul
              aria-label="Suggested addresses"
              className="mt-2 max-h-52 overflow-auto rounded-xl border border-border bg-background divide-y divide-border"
            >
              {search.locations.map((item) => (
                <li key={item.label + item.latitude + item.longitude}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-3 text-start text-sm hover:bg-muted focus-visible:bg-muted"
                    onClick={() => {
                      onSelectLocation(item);
                      setSearching(false);
                      setMapOpen(true);
                    }}
                  >
                    <MapPin className="size-4 shrink-0 text-brand" />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-2">
          {values.location ? (
            <p className="flex items-center gap-2 text-xs text-brand">
              <CheckCircle2 className="size-4" />
              Map pin set · {values.location.latitude.toFixed(5)},{" "}
              {values.location.longitude.toFixed(5)}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              No map pin yet. The event can still appear in the list.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {values.address.trim().length >= 3 &&
              !values.location &&
              !searching && (
                <Button
                  variant="outline"
                  disabled={!editable}
                  onClick={() => setSearching(true)}
                >
                  Find address
                </Button>
              )}
            <Button
              variant="outline"
              disabled={!editable || values.address.trim().length < 3}
              onClick={() => {
                setMapOpen((v) => !v);
                setSearching(false);
              }}
            >
              {mapOpen
                ? "Hide map"
                : values.location
                  ? "Adjust map pin"
                  : "Set pin on map"}
            </Button>
            {values.location && (
              <Button
                variant="ghost"
                disabled={!editable}
                onClick={() => {
                  onChange("location", null);
                  setMapOpen(false);
                  setSearching(false);
                }}
              >
                Remove pin
              </Button>
            )}
          </div>
          {mapOpen && (
            <EventLocationMap
              location={values.location}
              editable={editable}
              onChange={(location) => {
                if (editable) onChange("location", location);
              }}
            />
          )}
        </div>
      </div>
    </Card>
  );
}
