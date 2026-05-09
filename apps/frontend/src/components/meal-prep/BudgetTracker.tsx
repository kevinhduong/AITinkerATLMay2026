// ABOUTME: Progress bar showing estimated weekly cost vs. budget.
// ABOUTME: Turns amber when over 80% and red when over budget.

"use client";

import { useMemo } from "react";
import type { Meal, MealPlanMeta } from "@/lib/meal-prep/types";
import { totalCost } from "@/lib/meal-prep/derive";

interface BudgetTrackerProps {
  meals: Meal[];
  meta: MealPlanMeta;
}

export function BudgetTracker({ meals, meta }: BudgetTrackerProps) {
  const { spent, pct, over } = useMemo(() => {
    if (meta.weeklyBudget <= 0 || meals.length === 0) return { spent: 0, pct: 0, over: false };
    const spent = totalCost(meals, Math.max(1, meta.familySize));
    const pct = Math.min((spent / meta.weeklyBudget) * 100, 100);
    return { spent, pct, over: spent > meta.weeklyBudget };
  }, [meals, meta]);

  if (meta.weeklyBudget <= 0) return null;

  const barColor = over ? "#EF4444" : pct >= 80 ? "#F59E0B" : "#85ECCE";

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          weekly budget
        </span>
        <span className="font-mono text-xs tabular-nums text-foreground">
          <span className={over ? "text-red-500" : ""}>${spent.toFixed(0)}</span>
          <span className="text-muted-foreground"> / ${meta.weeklyBudget}</span>
        </span>
      </div>
      <div className="relative h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>
      {over && (
        <p className="mt-2 font-mono text-[10px] text-red-500">Over budget by ${(spent - meta.weeklyBudget).toFixed(0)}</p>
      )}
    </div>
  );
}
