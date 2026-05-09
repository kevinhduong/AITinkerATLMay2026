// ABOUTME: 4-tile stat bar showing weekly nutrition totals across the meal plan.
// ABOUTME: Displays avg daily calories, total protein, carbs, and fat.

"use client";

import { useMemo } from "react";
import type { Meal } from "@/lib/meal-prep/types";
import { avgDailyCalories, totals } from "@/lib/meal-prep/derive";

interface NutritionSummaryProps {
  meals: Meal[];
}

const ACCENT = {
  lilac: "#BEC2FF",
  mint: "#85ECCE",
  blue: "#3D92E8",
  orange: "#FFAC4D",
} as const;

export function NutritionSummary({ meals }: NutritionSummaryProps) {
  const stats = useMemo(() => {
    const t = totals(meals);
    const avgCal = avgDailyCalories(meals);
    return [
      { label: "avg daily cal", value: avgCal > 0 ? avgCal.toLocaleString() : "—", meta: "kcal / day", accent: "lilac" as const },
      { label: "protein", value: t.protein > 0 ? `${t.protein}g` : "—", meta: "total for week", accent: "mint" as const },
      { label: "carbs", value: t.carbs > 0 ? `${t.carbs}g` : "—", meta: "total for week", accent: "blue" as const },
      { label: "fat", value: t.fat > 0 ? `${t.fat}g` : "—", meta: "total for week", accent: "orange" as const },
    ];
  }, [meals]);

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ background: ACCENT[s.accent] }}
              aria-hidden
            />
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
              {s.label}
            </span>
          </div>
          <div className="mt-2 truncate text-2xl font-semibold leading-tight text-foreground">
            {s.value}
          </div>
          <div className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
            {s.meta}
          </div>
        </div>
      ))}
    </div>
  );
}
