import { Megaphone } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/class-names";
import {
  promotionPlans,
  getPromotionPlan,
  promotionPrice,
} from "../event-promotions";
import type { PromotionPlanId } from "../events.types";

export function PromotionFields({
  value,
  onChange,
  disabled = false,
}: {
  value: PromotionPlanId;
  onChange: (value: PromotionPlanId) => void;
  disabled?: boolean;
}) {
  const selected = getPromotionPlan(value);
  return (
    <Card className="p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          <Megaphone className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold">Promote this event</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Optional paid priority with a larger event card. Standard listings
            are always free.
          </p>
        </div>
      </div>
      <fieldset disabled={disabled} className="mt-4 space-y-2">
        <legend className="sr-only">Promotion plan</legend>
        {promotionPlans.map((plan) => (
          <label
            key={plan.id}
            className={cn(
              "flex items-start gap-2 rounded-xl border p-3",
              value === plan.id
                ? "border-brand bg-brand-soft"
                : "border-border",
              disabled ? "opacity-70" : "cursor-pointer hover:border-brand/50",
            )}
          >
            <input
              type="radio"
              name="promotion-plan"
              value={plan.id}
              checked={value === plan.id}
              onChange={() => onChange(plan.id)}
              className="mt-0.5 shrink-0 accent-primary"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold leading-snug">
                {plan.name}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {plan.description}
              </span>
            </span>
            <span className="shrink-0 text-[13px] font-semibold tabular-nums">
              {promotionPrice(plan.cents)}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
        <span className="text-muted-foreground">Estimated promotion price</span>
        <span className="font-semibold tabular-nums">
          {promotionPrice(selected.cents)}
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Paid selections continue to secure Stripe checkout after saving the
        event. If you cancel checkout, the listing stays published without a
        paid promotion. Priority begins only after verified payment or an
        administrator grant.
      </p>
    </Card>
  );
}
