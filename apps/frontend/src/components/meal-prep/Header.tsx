// ABOUTME: Workspace header for the meal prep canvas.
// ABOUTME: Shows plan title, subtitle, and generation timestamp badge.

"use client";

import type { MealPlanMeta } from "@/lib/meal-prep/types";

interface HeaderProps {
  title: string;
  subtitle: string;
  totalMeals: number;
  meta: MealPlanMeta;
}

export function Header({ title, subtitle, totalMeals, meta }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-5">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
        {totalMeals > 0 && (
          <span className="tabular-nums">
            <span className="font-semibold text-foreground">{totalMeals}</span>{" "}
            meals
          </span>
        )}
        {meta.familySize > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1 rounded-full bg-muted-foreground/50" />
            <span className="normal-case tracking-normal">
              {meta.familySize} {meta.familySize === 1 ? "person" : "people"}
            </span>
          </span>
        )}
        {meta.weeklyBudget > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1 rounded-full bg-muted-foreground/50" />
            <span className="normal-case tracking-normal">
              ${meta.weeklyBudget}/week budget
            </span>
          </span>
        )}
        {meta.generatedAt && (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500/70" />
            <span className="normal-case tracking-normal">
              {formatRelative(meta.generatedAt)}
            </span>
          </span>
        )}
      </div>
    </header>
  );
}

function formatRelative(iso: string): string {
  try {
    const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (seconds < 60) return "just generated";
    if (seconds < 3600) return `generated ${Math.floor(seconds / 60)}m ago`;
    return `generated ${Math.floor(seconds / 3600)}h ago`;
  } catch {
    return "generated";
  }
}
