import type { EventCategory } from "./events.types";

export const CATEGORIES: { id: EventCategory; label: string; long: string }[] =
  [
    { id: "music", label: "Music", long: "Music" },
    { id: "food", label: "Food", long: "Food & Drink" },
    { id: "festivals", label: "Festivals", long: "Festivals" },
    { id: "family", label: "Family", long: "Family" },
    { id: "sports", label: "Sports", long: "Sports" },
    { id: "arts", label: "Arts", long: "Arts & Culture" },
    { id: "nightlife", label: "Nightlife", long: "Nightlife" },
  ];

export function categoryLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.long ?? "Event";
}

// Literal Tailwind classes per category so the build keeps them.
const CATEGORY_STYLES: Record<
  string,
  { text: string; bg: string; soft: string }
> = {
  music: {
    text: "text-cat-music",
    bg: "bg-cat-music",
    soft: "bg-cat-music/10",
  },
  food: { text: "text-cat-food", bg: "bg-cat-food", soft: "bg-cat-food/10" },
  festivals: {
    text: "text-cat-festivals",
    bg: "bg-cat-festivals",
    soft: "bg-cat-festivals/10",
  },
  family: {
    text: "text-cat-family",
    bg: "bg-cat-family",
    soft: "bg-cat-family/10",
  },
  sports: {
    text: "text-cat-sports",
    bg: "bg-cat-sports",
    soft: "bg-cat-sports/10",
  },
  arts: { text: "text-cat-arts", bg: "bg-cat-arts", soft: "bg-cat-arts/10" },
  nightlife: {
    text: "text-cat-nightlife",
    bg: "bg-cat-nightlife",
    soft: "bg-cat-nightlife/10",
  },
};

const BRAND_STYLE = { text: "text-brand", bg: "bg-brand", soft: "bg-brand/10" };

export function categoryStyle(id: EventCategory) {
  return Object.hasOwn(CATEGORY_STYLES, id) ? CATEGORY_STYLES[id] : BRAND_STYLE;
}

export { BRAND_STYLE };

export const CITIES = [
  { id: "Lafayette", label: "Lafayette" },
  { id: "Youngsville", label: "Youngsville" },
  { id: "Broussard", label: "Broussard" },
  { id: "Scott", label: "Scott" },
  { id: "Carencro", label: "Carencro" },
];
