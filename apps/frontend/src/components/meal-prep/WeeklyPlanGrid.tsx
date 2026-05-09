// ABOUTME: 7-column × 4-row grid displaying the full week of meals.
// ABOUTME: Columns = days, rows = meal types (Breakfast / Lunch / Dinner / Snack).

"use client";

import { useMemo } from "react";
import type { Meal } from "@/lib/meal-prep/types";
import { DAYS, MEAL_TYPES, groupByDayAndType } from "@/lib/meal-prep/derive";
import { MealSlot } from "./MealSlot";

interface WeeklyPlanGridProps {
  meals: Meal[];
  selectedMealId: string | null;
  highlightedMealIds: string[];
  onSelectMeal: (id: string | null) => void;
}

export function WeeklyPlanGrid({
  meals,
  selectedMealId,
  highlightedMealIds,
  onSelectMeal,
}: WeeklyPlanGridProps) {
  const slotMap = useMemo(() => groupByDayAndType(meals), [meals]);
  const highlighted = useMemo(() => new Set(highlightedMealIds), [highlightedMealIds]);

  if (meals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
        <p className="text-sm font-medium text-muted-foreground">No meals yet</p>
        <p className="mt-1 text-xs text-muted-foreground/60">
          Ask the assistant to generate a meal plan
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full min-w-[640px] table-fixed border-collapse">
        <thead>
          <tr>
            <th className="w-20 border-b border-border px-3 py-2.5 text-left font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
              Meal
            </th>
            {DAYS.map((day) => (
              <th
                key={day}
                className="border-b border-border px-2 py-2.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MEAL_TYPES.map((mealType, rowIdx) => (
            <tr key={mealType} className={rowIdx < MEAL_TYPES.length - 1 ? "border-b border-border/50" : ""}>
              <td className="px-3 py-2 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                {mealType}
              </td>
              {DAYS.map((day) => {
                const meal = slotMap.get(`${day}:${mealType}`);
                return (
                  <td key={day} className="p-1.5">
                    <MealSlot
                      meal={meal}
                      day={day}
                      mealType={mealType}
                      isSelected={!!meal && meal.id === selectedMealId}
                      isHighlighted={!!meal && highlighted.has(meal.id)}
                      onClick={() => onSelectMeal(meal?.id ?? null)}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
