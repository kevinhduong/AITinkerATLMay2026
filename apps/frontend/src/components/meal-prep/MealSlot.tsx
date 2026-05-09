// ABOUTME: Single cell in the weekly plan grid — empty placeholder or populated meal card.
// ABOUTME: Handles selected/highlighted visual states and click-to-select.

"use client";

import type { Meal } from "@/lib/meal-prep/types";

interface MealSlotProps {
  meal?: Meal;
  day: string;
  mealType: string;
  isSelected: boolean;
  isHighlighted: boolean;
  onClick: () => void;
}

export function MealSlot({ meal, isSelected, isHighlighted, onClick }: MealSlotProps) {
  if (!meal) {
    return (
      <button
        onClick={onClick}
        className="flex h-full min-h-[72px] w-full items-center justify-center rounded-lg border border-dashed border-border/50 text-muted-foreground/30 transition hover:border-border hover:text-muted-foreground/60"
        aria-label="Empty slot"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`relative flex h-full min-h-[72px] w-full flex-col gap-1 rounded-lg border p-2 text-left transition ${
        isSelected
          ? "border-[#BEC2FF] bg-[#BEC2FF1A] shadow-sm"
          : isHighlighted
            ? "border-[#85ECCE] bg-[#85ECCE1A]"
            : "border-border bg-card hover:border-border/80 hover:bg-muted/30"
      }`}
      aria-pressed={isSelected}
    >
      <span className="line-clamp-2 text-[11px] font-medium leading-tight text-foreground">
        {meal.recipeName}
      </span>
      <div className="mt-auto flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
        <span>{meal.calories} cal</span>
        <span className="opacity-40">·</span>
        <span>{meal.prepMinutes}m</span>
      </div>
    </button>
  );
}
