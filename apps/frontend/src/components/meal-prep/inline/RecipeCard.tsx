// ABOUTME: Controlled Gen UI component — rendered inline in chat by the renderRecipeCard tool.
// ABOUTME: Streaming-safe: renders whatever fields are available; no field is required.

"use client";

import { MousePointerClick } from "lucide-react";
import { cuisineColor, dietaryTagColor } from "@/lib/meal-prep/derive";

export interface RecipeCardProps {
  mealId?: string;
  recipeName?: string;
  day?: string;
  mealType?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  prepMinutes?: number;
  ingredients?: string[];
  instructions?: string;
  cuisineTag?: string;
  dietaryTags?: string[];
  onSelect?: (id: string) => void;
}

export function RecipeCard({
  mealId,
  recipeName,
  day,
  mealType,
  calories,
  protein,
  carbs,
  fat,
  prepMinutes,
  ingredients,
  instructions,
  cuisineTag,
  dietaryTags,
  onSelect,
}: RecipeCardProps) {
  return (
    <div className="my-2 max-w-[380px] overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Header strip */}
      <div
        className="h-1.5 w-full"
        style={{ background: cuisineTag ? cuisineColor(cuisineTag) : "#BEC2FF" }}
      />

      <div className="p-4">
        {/* Title row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-foreground">
              {recipeName ?? "…"}
            </div>
            {(day || mealType) && (
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                {[day, mealType].filter(Boolean).join(" · ")}
              </div>
            )}
          </div>
          {cuisineTag && (
            <span
              className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] text-background"
              style={{ background: cuisineColor(cuisineTag) }}
            >
              {cuisineTag}
            </span>
          )}
        </div>

        {/* Nutrition badges */}
        {(calories || protein || carbs || fat) ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {calories != null && <StatBadge label="cal" value={calories} color="#BEC2FF" />}
            {protein != null && <StatBadge label="protein" value={`${protein}g`} color="#85ECCE" />}
            {carbs != null && <StatBadge label="carbs" value={`${carbs}g`} color="#3D92E8" />}
            {fat != null && <StatBadge label="fat" value={`${fat}g`} color="#FFAC4D" />}
            {prepMinutes != null && <StatBadge label="prep" value={`${prepMinutes}m`} color="#94A3B8" />}
          </div>
        ) : null}

        {/* Dietary tags */}
        {dietaryTags && dietaryTags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {dietaryTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full px-2 py-0.5 font-mono text-[10px] text-background"
                style={{ background: dietaryTagColor(tag) }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Ingredients */}
        {ingredients && ingredients.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">Ingredients</p>
            <ul className="space-y-0.5">
              {ingredients.map((ing, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-foreground">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/40" />
                  {ing}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Instructions */}
        {instructions && (
          <div className="mt-3">
            <p className="mb-1 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">Instructions</p>
            <p className="text-xs leading-relaxed text-foreground">{instructions}</p>
          </div>
        )}

        {/* Open in canvas CTA */}
        {mealId && onSelect && (
          <button
            type="button"
            onClick={() => onSelect(mealId)}
            className="mt-3 inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground hover:bg-primary/90"
          >
            <MousePointerClick className="size-3" />
            Open in canvas
          </button>
        )}
      </div>
    </div>
  );
}

function StatBadge({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-border bg-background px-2.5 py-1.5">
      <span className="font-mono text-[13px] font-semibold" style={{ color }}>
        {value}
      </span>
      <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
