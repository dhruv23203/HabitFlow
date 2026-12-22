export const COLORS = ["indigo", "emerald", "amber", "rose", "violet", "sky"] as const;
export const CATEGORIES = ["health", "fitness", "learning", "productivity", "mindfulness"] as const;
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export const FREQUENCIES = ["daily", "weekly"] as const;
export const PRIORITIES = ["low", "medium", "high"] as const;

// Full class names, because Tailwind only ships classes it can read in the source.
export const COLOR_CLASSES: Record<string, { bar: string; swatch: string; ring: string }> = {
  indigo: { bar: "bg-indigo-400 dark:bg-indigo-500", swatch: "bg-indigo-500", ring: "ring-indigo-500" },
  emerald: { bar: "bg-emerald-400 dark:bg-emerald-500", swatch: "bg-emerald-500", ring: "ring-emerald-500" },
  amber: { bar: "bg-amber-400 dark:bg-amber-500", swatch: "bg-amber-500", ring: "ring-amber-500" },
  rose: { bar: "bg-rose-400 dark:bg-rose-500", swatch: "bg-rose-500", ring: "ring-rose-500" },
  violet: { bar: "bg-violet-400 dark:bg-violet-500", swatch: "bg-violet-500", ring: "ring-violet-500" },
  sky: { bar: "bg-sky-400 dark:bg-sky-500", swatch: "bg-sky-500", ring: "ring-sky-500" },
};
