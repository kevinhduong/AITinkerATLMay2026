// ABOUTME: Main canvas page for the AI Meal Prep workspace.
// ABOUTME: Wires all frontend tools, registers Gen UI renderers, and renders the weekly plan.

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import {
  CopilotChatConfigurationProvider,
  CopilotSidebar,
  useAgent,
  useConfigureSuggestions,
  useCopilotKit,
  useDefaultRenderTool,
  useFrontendTool,
} from "@copilotkit/react-core/v2";

import type { AgentState, MealFilter } from "@/lib/meal-prep/types";
import { initialState, emptyFilter } from "@/lib/meal-prep/state";
import { applyFilter } from "@/lib/meal-prep/derive";

import { Header } from "@/components/meal-prep/Header";
import { WeeklyPlanGrid } from "@/components/meal-prep/WeeklyPlanGrid";
import { NutritionSummary } from "@/components/meal-prep/NutritionSummary";
import { BudgetTracker } from "@/components/meal-prep/BudgetTracker";
import { CuisineBreakdown } from "@/components/meal-prep/CuisineBreakdown";
import { DietaryTagList } from "@/components/meal-prep/DietaryTagList";
import { RecipeCard } from "@/components/meal-prep/inline/RecipeCard";
import { NutritionAnalysisCard } from "@/components/meal-prep/inline/NutritionAnalysisCard";
import { ToolFallbackCard } from "@/components/copilot/ToolFallbackCard";

function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <>{children}</>;
}

function mergeAgentState(raw: unknown): AgentState {
  const partial =
    raw && typeof raw === "object" ? (raw as Partial<AgentState>) : {};
  return {
    ...initialState,
    ...partial,
    filter: { ...initialState.filter, ...(partial.filter ?? {}) },
    header: { ...initialState.header, ...(partial.header ?? {}) },
    meta: { ...initialState.meta, ...(partial.meta ?? {}) },
    meals: partial.meals ?? initialState.meals,
    highlightedMealIds: partial.highlightedMealIds ?? initialState.highlightedMealIds,
    selectedMealId: partial.selectedMealId ?? initialState.selectedMealId,
  };
}

// Subscribes to agent state via useAgent() so render closures never capture
// stale state. This pattern is required by useFrontendTool({ render }) in v2.
function useLiveAgentState() {
  const { agent } = useAgent();
  const state = mergeAgentState(agent?.state);
  const setState = (updater: (prev: AgentState) => AgentState) => {
    agent?.setState(updater(mergeAgentState(agent?.state)));
  };
  return { agent, state, setState };
}

// Inline wrapper for renderCuisineBreakdown — reads live state each render.
function LiveCuisineBreakdown() {
  const { state } = useLiveAgentState();
  return (
    <div className="my-2">
      <CuisineBreakdown meals={state.meals} compact />
    </div>
  );
}

function CanvasInner() {
  const { agent } = useAgent();
  const { copilotkit } = useCopilotKit();

  useConfigureSuggestions({
    available: "before-first-message",
    suggestions: [
      {
        title: "Generate a meal plan",
        message: "Generate a 7-day meal plan for a family of 2 with a $100 weekly budget.",
      },
      {
        title: "Analyze nutrition",
        message: "Analyze the nutrition for the full week.",
      },
      {
        title: "Show only vegetarian",
        message: "Filter the canvas to show only vegetarian meals.",
      },
      {
        title: "Budget-friendly swap",
        message: "Find the most expensive meal and suggest a cheaper alternative.",
      },
    ],
  });

  const injectPrompt = useCallback(
    (prompt: string) => {
      if (!agent) return;
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `msg-${Date.now()}`;
      agent.addMessage({ id, role: "user", content: prompt });
      void copilotkit.runAgent({ agent }).catch((error: unknown) => {
        console.error("injectPrompt: runAgent failed", error);
      });
    },
    [agent, copilotkit],
  );

  const state = mergeAgentState(agent?.state);

  const updateState = useCallback(
    (updater: (prev: AgentState) => AgentState) => {
      agent?.setState(updater(mergeAgentState(agent?.state)));
    },
    [agent],
  );

  // ---- State-mutator frontend tools ----------------------------------------

  useFrontendTool({
    name: "setHeader",
    description: "Update the workspace heading (title and subtitle).",
    parameters: z.object({
      title: z.string().optional(),
      subtitle: z.string().optional(),
    }),
    handler: async ({ title, subtitle }) => {
      updateState((prev) => ({
        ...prev,
        header: {
          title: title ?? prev.header.title,
          subtitle: subtitle ?? prev.header.subtitle,
        },
      }));
      return "header updated";
    },
  });

  useFrontendTool({
    name: "setMeals",
    description: "Replace the entire meal list.",
    parameters: z.object({
      meals: z.array(z.object({
        id: z.string(),
        day: z.string(),
        mealType: z.string(),
        recipeName: z.string(),
        servings: z.number(),
        prepMinutes: z.number(),
        calories: z.number(),
        protein: z.number(),
        carbs: z.number(),
        fat: z.number(),
        estimatedCost: z.number(),
        cuisineTag: z.string(),
        dietaryTags: z.array(z.string()),
        ingredients: z.array(z.string()),
        instructions: z.string(),
      })),
    }),
    handler: async ({ meals }) => {
      updateState((prev) => ({
        ...prev,
        meals: meals as AgentState["meals"],
        selectedMealId: null,
        highlightedMealIds: [],
      }));
      return `loaded ${meals.length} meals`;
    },
  });

  useFrontendTool({
    name: "setMealPlanMeta",
    description: "Update plan metadata (familySize, weeklyBudget, dietaryPreferences, generatedAt).",
    parameters: z.object({
      familySize: z.number().optional(),
      weeklyBudget: z.number().optional(),
      dietaryPreferences: z.array(z.string()).optional(),
      generatedAt: z.string().optional(),
    }),
    handler: async ({ familySize, weeklyBudget, dietaryPreferences, generatedAt }) => {
      updateState((prev) => ({
        ...prev,
        meta: {
          familySize: familySize ?? prev.meta.familySize,
          weeklyBudget: weeklyBudget ?? prev.meta.weeklyBudget,
          dietaryPreferences: dietaryPreferences ?? prev.meta.dietaryPreferences,
          generatedAt: generatedAt ?? prev.meta.generatedAt,
        },
      }));
      return "meta updated";
    },
  });

  useFrontendTool({
    name: "setFilter",
    description: "Partial-merge into the canvas filter.",
    parameters: z.object({
      days: z.array(z.string()).optional(),
      mealTypes: z.array(z.string()).optional(),
      cuisineTags: z.array(z.string()).optional(),
      dietaryTags: z.array(z.string()).optional(),
      maxCalories: z.number().nullable().optional(),
      search: z.string().optional(),
    }),
    handler: async (patch) => {
      updateState((prev) => ({
        ...prev,
        filter: { ...prev.filter, ...(patch as Partial<MealFilter>) },
      }));
      return "filter updated";
    },
  });

  useFrontendTool({
    name: "clearFilters",
    description: "Reset all canvas filters.",
    parameters: z.object({}),
    handler: async () => {
      updateState((prev) => ({ ...prev, filter: emptyFilter }));
      return "filters cleared";
    },
  });

  useFrontendTool({
    name: "highlightMeals",
    description: "Highlight specific meal cards. Pass [] to clear.",
    parameters: z.object({ mealIds: z.array(z.string()) }),
    handler: async ({ mealIds }) => {
      updateState((prev) => ({ ...prev, highlightedMealIds: mealIds }));
      return `highlighted ${mealIds.length} meals`;
    },
  });

  useFrontendTool({
    name: "selectMeal",
    description: "Open the detail panel for a meal. Pass null to close.",
    parameters: z.object({ mealId: z.string().nullable() }),
    handler: async ({ mealId }) => {
      updateState((prev) => ({ ...prev, selectedMealId: mealId }));
      return mealId ? `selected ${mealId}` : "selection cleared";
    },
  });

  // ---- Controlled Gen UI renderers -----------------------------------------

  useFrontendTool({
    name: "renderRecipeCard",
    description: "Render an inline recipe card in chat for a specific meal.",
    parameters: z.object({
      mealId: z.string().optional(),
      recipeName: z.string().optional(),
      day: z.string().optional(),
      mealType: z.string().optional(),
      calories: z.number().optional(),
      protein: z.number().optional(),
      carbs: z.number().optional(),
      fat: z.number().optional(),
      prepMinutes: z.number().optional(),
      ingredients: z.array(z.string()).optional(),
      instructions: z.string().optional(),
      cuisineTag: z.string().optional(),
      dietaryTags: z.array(z.string()).optional(),
    }),
    render: ({ args }) => (
      <RecipeCard
        {...args}
        onSelect={(id) => updateState((prev) => ({ ...prev, selectedMealId: id }))}
      />
    ),
  });

  useFrontendTool({
    name: "renderCuisineBreakdown",
    description: "Render an inline cuisine distribution chart in chat.",
    parameters: z.object({}),
    render: () => <LiveCuisineBreakdown />,
  });

  // Open-ended catch-all: analyze_nutrition surfaces here as NutritionAnalysisCard.
  // Any other unregistered tool falls back to the generic ToolFallbackCard.
  useDefaultRenderTool({
    render: ({ name, status, result, parameters }) => {
      if (name === "analyze_nutrition") {
        return (
          <NutritionAnalysisCard
            result={result}
            status={status === "inProgress" ? "executing" : status === "complete" ? "complete" : "error"}
          />
        );
      }
      return (
        <ToolFallbackCard
          name={name}
          status={status}
          result={result}
          parameters={parameters}
        />
      );
    },
  });

  // ---- Render --------------------------------------------------------------

  const visibleMeals = useMemo(
    () => applyFilter(state.meals, state.filter),
    [state.meals, state.filter],
  );

  const handleSelectMeal = (id: string | null) =>
    updateState((prev) => ({
      ...prev,
      selectedMealId: prev.selectedMealId === id ? null : id,
    }));

  const handleToggleDietaryTag = (tag: string) =>
    updateState((prev) => {
      const has = prev.filter.dietaryTags.includes(tag);
      return {
        ...prev,
        filter: {
          ...prev.filter,
          dietaryTags: has
            ? prev.filter.dietaryTags.filter((t) => t !== tag)
            : [...prev.filter.dietaryTags, tag],
        },
      };
    });

  return (
    <>
      <main className="flex h-screen flex-col gap-5 overflow-y-auto bg-background px-6 py-6">
        <Header
          title={state.header.title}
          subtitle={state.header.subtitle}
          totalMeals={state.meals.length}
          meta={state.meta}
        />

        <NutritionSummary meals={visibleMeals} />

        <div className="grid gap-3 md:grid-cols-[1fr_280px]">
          <BudgetTracker meals={state.meals} meta={state.meta} />
          <CuisineBreakdown meals={state.meals} compact />
        </div>

        <DietaryTagList
          meals={state.meals}
          filter={state.filter}
          onToggleTag={handleToggleDietaryTag}
        />

        <div className="flex-1">
          <WeeklyPlanGrid
            meals={visibleMeals}
            selectedMealId={state.selectedMealId}
            highlightedMealIds={state.highlightedMealIds}
            onSelectMeal={handleSelectMeal}
          />
        </div>
      </main>

      <CopilotSidebar
        defaultOpen
        width={420}
        input={{ disclaimer: () => null, className: "pb-6" }}
      />
    </>
  );
}

function MealPrepPage() {
  return (
    <CopilotChatConfigurationProvider agentId="default">
      <CanvasInner />
    </CopilotChatConfigurationProvider>
  );
}

export default function Page() {
  return (
    <ClientOnly>
      <MealPrepPage />
    </ClientOnly>
  );
}
