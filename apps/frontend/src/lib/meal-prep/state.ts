// ABOUTME: Initial and empty state constants for the meal prep canvas.
// ABOUTME: Used by mergeAgentState to provide safe defaults for all nested fields.

import type { AgentState, MealFilter } from "./types";

export const emptyFilter: MealFilter = {
  days: [],
  mealTypes: [],
  cuisineTags: [],
  dietaryTags: [],
  maxCalories: null,
  search: "",
};

export const initialState: AgentState = {
  meals: [],
  filter: emptyFilter,
  selectedMealId: null,
  highlightedMealIds: [],
  header: {
    title: "AI Meal Prep",
    subtitle: "Ask the assistant to generate your weekly meal plan",
  },
  meta: {
    generatedAt: null,
    familySize: 2,
    weeklyBudget: 100,
    dietaryPreferences: [],
  },
};
