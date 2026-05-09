// ABOUTME: Domain types for the AI Meal Prep canvas.
// ABOUTME: Mirrors the Python TypedDicts in apps/agent/src/meal_state.py.

export type Day = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export interface Meal {
  id: string;
  day: Day;
  mealType: MealType;
  recipeName: string;
  servings: number;
  prepMinutes: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  estimatedCost: number;
  cuisineTag: string;
  dietaryTags: string[];
  ingredients: string[];
  instructions: string;
}

export interface MealFilter {
  days: Day[];
  mealTypes: MealType[];
  cuisineTags: string[];
  dietaryTags: string[];
  maxCalories: number | null;
  search: string;
}

export interface MealPlanMeta {
  generatedAt: string | null;
  familySize: number;
  weeklyBudget: number;
  dietaryPreferences: string[];
}

export interface AgentState {
  meals: Meal[];
  filter: MealFilter;
  selectedMealId: string | null;
  highlightedMealIds: string[];
  header: { title: string; subtitle: string };
  meta: MealPlanMeta;
}
