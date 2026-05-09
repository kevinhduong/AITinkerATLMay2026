# ABOUTME: MealStateMiddleware — declares the meal-prep canvas fields on the agent's TypedDict
# ABOUTME: state schema so they survive STATE_SNAPSHOT round-trips between agent and frontend.

from __future__ import annotations

from typing import Annotated, Any, List, Optional

from langchain.agents.middleware.types import AgentMiddleware, AgentState
from typing_extensions import NotRequired, TypedDict


def _replace(_left: Any, right: Any) -> Any:
    return right


class _Header(TypedDict, total=False):
    title: str
    subtitle: str


class _MealPlanMeta(TypedDict, total=False):
    generatedAt: Optional[str]
    familySize: int
    weeklyBudget: float
    dietaryPreferences: List[str]


class _MealFilter(TypedDict, total=False):
    days: List[str]
    mealTypes: List[str]
    cuisineTags: List[str]
    dietaryTags: List[str]
    maxCalories: Optional[float]
    search: str


class _Meal(TypedDict, total=False):
    id: str
    day: str
    mealType: str
    recipeName: str
    servings: int
    prepMinutes: int
    calories: int
    protein: int
    carbs: int
    fat: int
    estimatedCost: float
    cuisineTag: str
    dietaryTags: List[str]
    ingredients: List[str]
    instructions: str


class MealCanvasState(AgentState):
    meals: NotRequired[Annotated[List[_Meal], _replace]]
    filter: NotRequired[Annotated[_MealFilter, _replace]]
    selectedMealId: NotRequired[Annotated[Optional[str], _replace]]
    highlightedMealIds: NotRequired[Annotated[List[str], _replace]]
    header: NotRequired[Annotated[_Header, _replace]]
    meta: NotRequired[Annotated[_MealPlanMeta, _replace]]


class MealStateMiddleware(AgentMiddleware[MealCanvasState, Any]):  # type: ignore[type-arg]
    state_schema = MealCanvasState

    def before_agent(self, state: Any, runtime: Any) -> dict[str, Any] | None:
        # Canvas starts empty — the agent generates the plan on demand.
        return None
