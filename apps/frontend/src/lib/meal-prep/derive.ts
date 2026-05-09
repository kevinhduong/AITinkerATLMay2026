// ABOUTME: Pure derivation helpers for meal prep canvas — filtering, grouping, color mapping.
// ABOUTME: No side effects; all functions take state and return new values.

import type { Meal, MealFilter, Day, MealType } from "./types";

export const DAYS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

export function applyFilter(meals: Meal[], filter: MealFilter): Meal[] {
  return meals.filter((m) => {
    if (filter.days.length > 0 && !filter.days.includes(m.day)) return false;
    if (filter.mealTypes.length > 0 && !filter.mealTypes.includes(m.mealType)) return false;
    if (filter.cuisineTags.length > 0 && !filter.cuisineTags.includes(m.cuisineTag)) return false;
    if (filter.dietaryTags.length > 0 && !filter.dietaryTags.some((t) => m.dietaryTags.includes(t))) return false;
    if (filter.maxCalories !== null && m.calories > filter.maxCalories) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      if (!m.recipeName.toLowerCase().includes(q) && !m.cuisineTag.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function groupByDayAndType(meals: Meal[]): Map<string, Meal> {
  const map = new Map<string, Meal>();
  for (const m of meals) {
    map.set(`${m.day}:${m.mealType}`, m);
  }
  return map;
}

export function totalCost(meals: Meal[], familySize: number): number {
  return meals.reduce((sum, m) => sum + m.estimatedCost * m.servings, 0) * familySize;
}

export function avgDailyCalories(meals: Meal[]): number {
  if (meals.length === 0) return 0;
  const days = new Set(meals.map((m) => m.day));
  const total = meals.reduce((sum, m) => sum + m.calories, 0);
  return Math.round(total / days.size);
}

export function totals(meals: Meal[]): { calories: number; protein: number; carbs: number; fat: number } {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function cuisineCounts(meals: Meal[]): { cuisine: string; count: number }[] {
  const map = new Map<string, number>();
  for (const m of meals) {
    map.set(m.cuisineTag, (map.get(m.cuisineTag) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([cuisine, count]) => ({ cuisine, count }))
    .sort((a, b) => b.count - a.count);
}

export function allDietaryTags(meals: Meal[]): string[] {
  const set = new Set<string>();
  for (const m of meals) m.dietaryTags.forEach((t) => set.add(t));
  return Array.from(set).sort();
}

const CUISINE_COLORS: Record<string, string> = {
  Italian: "#E8734A",
  Mexican: "#F5C842",
  Asian: "#85ECCE",
  Mediterranean: "#3D92E8",
  American: "#BEC2FF",
  Indian: "#FFAC4D",
  "Middle Eastern": "#C084FC",
  French: "#F9A8D4",
  Thai: "#86EFAC",
  Japanese: "#FCA5A5",
};

export function cuisineColor(cuisine: string): string {
  return CUISINE_COLORS[cuisine] ?? "#94A3B8";
}

export function dietaryTagColor(tag: string): string {
  const colors: Record<string, string> = {
    vegan: "#85ECCE",
    vegetarian: "#86EFAC",
    "gluten-free": "#FFAC4D",
    "dairy-free": "#BEC2FF",
    "nut-free": "#FCA5A5",
    keto: "#C084FC",
    paleo: "#F5C842",
    "low-carb": "#3D92E8",
  };
  return colors[tag.toLowerCase()] ?? "#94A3B8";
}
