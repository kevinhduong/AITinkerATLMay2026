// ABOUTME: Pill list of all active dietary tags across the visible meal plan.
// ABOUTME: Clicking a tag toggles a dietary filter on the canvas.

"use client";

import { useMemo } from "react";
import type { Meal, MealFilter } from "@/lib/meal-prep/types";
import { allDietaryTags, dietaryTagColor } from "@/lib/meal-prep/derive";

interface DietaryTagListProps {
  meals: Meal[];
  filter: MealFilter;
  onToggleTag: (tag: string) => void;
}

export function DietaryTagList({ meals, filter, onToggleTag }: DietaryTagListProps) {
  const tags = useMemo(() => allDietaryTags(meals), [meals]);

  if (tags.length === 0) return null;

  const active = new Set(filter.dietaryTags);

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const isActive = active.has(tag);
        return (
          <button
            key={tag}
            onClick={() => onToggleTag(tag)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition ${
              isActive
                ? "border-transparent text-background"
                : "border-border bg-card text-muted-foreground hover:border-border/60"
            }`}
            style={isActive ? { background: dietaryTagColor(tag) } : undefined}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
