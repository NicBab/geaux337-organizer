import type { PromotionPlanId } from "./events.types";

type Plan = {
  id: PromotionPlanId;
  name: string;
  description: string;
  cents: number;
};

export const promotionPlans: readonly Plan[] = [
  {
    id: "standard",
    name: "Standard listing",
    description: "Normal discovery placement.",
    cents: 0,
  },
  {
    id: "category_1d",
    name: "Category priority · 24 hours",
    description: "Large card at the top of the selected category.",
    cents: 999,
  },
  {
    id: "category_3d",
    name: "Category priority · 3 days",
    description: "Three days of category priority.",
    cents: 2499,
  },
  {
    id: "category_7d",
    name: "Category priority · 7 days",
    description: "Seven days of category priority.",
    cents: 4999,
  },
  {
    id: "homepage_1d",
    name: "Homepage featured · 24 hours",
    description: "Priority in the All events feed.",
    cents: 1999,
  },
];

export function isPromotionPlan(value: unknown): value is PromotionPlanId {
  return promotionPlans.some((plan) => plan.id === value);
}

export function getPromotionPlan(id?: PromotionPlanId) {
  return promotionPlans.find((plan) => plan.id === id) ?? promotionPlans[0];
}

export function promotionPrice(cents: number) {
  return cents === 0 ? "Free" : `$${(cents / 100).toFixed(2)}`;
}
