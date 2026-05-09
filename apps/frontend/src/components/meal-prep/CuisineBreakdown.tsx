// ABOUTME: Horizontal bar chart of meals per cuisine type — mirrors WorkshopDemand pattern.
// ABOUTME: Renders in canvas (full width) and inline in chat via renderCuisineBreakdown tool.

"use client";

import { useMemo } from "react";
import type { Meal } from "@/lib/meal-prep/types";
import { cuisineCounts, cuisineColor } from "@/lib/meal-prep/derive";

interface CuisineBreakdownProps {
  meals: Meal[];
  compact?: boolean;
}

export function CuisineBreakdown({ meals, compact }: CuisineBreakdownProps) {
  const rows = useMemo(() => cuisineCounts(meals), [meals]);

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No meals loaded yet.
      </div>
    );
  }

  const visible = compact ? rows.slice(0, 6) : rows;
  const max = Math.max(1, ...visible.map((r) => r.count));

  return (
    <section
      className={`flex h-full flex-col rounded-xl border border-border bg-card shadow-sm ${compact ? "p-4" : "p-5"}`}
      aria-label="Cuisine breakdown"
    >
      <header className="mb-3 flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          cuisine variety
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          {rows.length} cuisines
        </span>
      </header>
      <ul className={`flex flex-col ${compact ? "gap-1.5" : "gap-2"}`}>
        {visible.map(({ cuisine, count }) => {
          const pct = (count / max) * 100;
          return (
            <li key={cuisine}>
              <div
                className={`grid w-full items-center gap-3 rounded-lg px-2 py-1.5 ${
                  compact
                    ? "grid-cols-[120px_minmax(0,1fr)_32px]"
                    : "grid-cols-[150px_minmax(0,1fr)_44px]"
                }`}
              >
                <span className={`truncate text-foreground ${compact ? "text-[12px]" : "text-sm"}`}>
                  {cuisine}
                </span>
                <span className={`relative overflow-hidden rounded-full bg-muted ${compact ? "h-2" : "h-2.5"}`} aria-hidden>
                  <span
                    className="absolute inset-y-0 left-0 rounded-full transition-all"
                    style={{ width: `${pct}%`, background: cuisineColor(cuisine) }}
                  />
                </span>
                <span className={`text-right font-mono tabular-nums text-foreground ${compact ? "text-[11px]" : "text-xs"}`}>
                  {count}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
