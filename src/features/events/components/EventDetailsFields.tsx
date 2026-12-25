import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { useEventCategories } from "../hooks/useEventCategories";
import type { EventFormValues } from "../events.types";
type Props = {
  values: EventFormValues;
  errors: Partial<Record<keyof EventFormValues, string>>;
  onChange: <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => void;
};
export function EventDetailsFields({ values, errors, onChange }: Props) {
  const { categories, categoriesLoading, categoriesError, refreshCategories } =
    useEventCategories();
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-[17px] font-semibold tracking-tight">
          Event details
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Help attendees know what to expect.
        </p>
      </div>
      <div className="space-y-5">
        <div>
          <Label htmlFor="event-title">
            Event name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="event-title"
            value={values.title}
            onChange={(e) => onChange("title", e.target.value)}
            placeholder="e.g. Beginner Watercolor Class"
            className="mt-2 h-11 rounded-xl bg-background"
            maxLength={150}
            aria-invalid={!!errors.title}
          />
          {errors.title && (
            <p role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.title}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="event-website">Business website URL (optional)</Label>
          <Input
            id="event-website"
            type="url"
            inputMode="url"
            value={values.website_url}
            onChange={(e) => onChange("website_url", e.target.value)}
            placeholder="https://yourbusiness.com"
            className="mt-2 h-11 rounded-xl bg-background"
            maxLength={2048}
            aria-invalid={!!errors.website_url}
            aria-describedby="event-website-help"
          />
          <p
            id="event-website-help"
            role={errors.website_url ? "alert" : undefined}
            className={
              errors.website_url
                ? "mt-1.5 text-xs text-destructive"
                : "mt-1.5 text-xs text-muted-foreground"
            }
          >
            {errors.website_url ??
              "Link to your business or organization's website, separate from ticket purchases."}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="event-category">Category</Label>
            <div className="mt-2">
              <Select
                id="event-category"
                disabled={categoriesLoading || Boolean(categoriesError)}
                value={values.category}
                onChange={(e) => {
                  const category = categories.find(
                    (item) => item.id === e.target.value,
                  );
                  if (category) onChange("category", category.id);
                }}
              >
                {!categories.some((c) => c.id === values.category) && (
                  <option value={values.category}>
                    {values.category.replaceAll("_", " ")}
                  </option>
                )}
                {categories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.label}
                  </option>
                ))}
              </Select>
              {categoriesError && (
                <p role="alert" className="mt-2 text-xs text-destructive">
                  {categoriesError}{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={refreshCategories}
                  >
                    Retry
                  </button>
                </p>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="event-age">Age guidance</Label>
            <div className="mt-2">
              <Select
                id="event-age"
                value={values.age_info}
                onChange={(e) => onChange("age_info", e.target.value)}
              >
                <option>All ages</option>
                <option>Family friendly</option>
                <option>13+</option>
                <option>18+</option>
                <option>21+</option>
              </Select>
            </div>
          </div>
        </div>
        <div>
          <Label htmlFor="event-description">
            Description <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="event-description"
            rows={5}
            value={values.description}
            onChange={(e) => onChange("description", e.target.value)}
            placeholder="Tell attendees what makes this event special…"
            maxLength={4000}
            className="mt-2 min-h-32 rounded-xl bg-background"
            aria-invalid={!!errors.description}
          />
          <div className="mt-1.5 flex justify-between gap-3">
            <span
              role={errors.description ? "alert" : undefined}
              className={
                errors.description
                  ? "text-xs text-destructive"
                  : "text-xs text-muted-foreground"
              }
            >
              {errors.description ??
                "Include any important details, accessibility or arrival instructions."}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {values.description.length}/4000
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
