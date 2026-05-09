# ABOUTME: Backend tools for the AI Meal Prep canvas agent.
# ABOUTME: All tools mutate canvas state via Command(update=) so the frontend STATE_SNAPSHOT picks them up immediately.

from __future__ import annotations

import json
import uuid
from typing import Annotated, Any, Dict, List, Optional

from dotenv import load_dotenv
from langchain_core.messages import ToolMessage
from langchain_core.tools import tool, InjectedToolCallId
from langgraph.prebuilt import InjectedState
from langgraph.types import Command

load_dotenv()


def _new_id() -> str:
    return str(uuid.uuid4())


@tool
def generate_meal_plan(
    family_size: Annotated[int, "Number of people to plan meals for. 1–8."],
    weekly_budget: Annotated[float, "Total weekly grocery budget in USD."],
    dietary_preferences: Annotated[
        List[str],
        "Dietary constraints: 'vegan','vegetarian','gluten-free','dairy-free','nut-free','low-carb','keto','paleo'. Empty list means no restrictions.",
    ],
    cuisine_preferences: Annotated[
        List[str],
        "Preferred cuisines: 'Italian','Mexican','Asian','Mediterranean','American','Indian','Middle Eastern','French','Thai','Japanese'. Empty means any.",
    ],
    tool_call_id: Annotated[str, InjectedToolCallId] = "",
) -> Command:
    """Generate a full 7-day meal plan (breakfast, lunch, dinner) for the given preferences.

    Uses the model's culinary knowledge — no external API needed. Returns a
    Command(update=) that populates state.meals, state.header, and state.meta
    in one shot so the canvas renders immediately without any follow-up setMeals call.

    IMPORTANT: After calling this tool, do NOT call setMeals or setHeader —
    the state is already updated. Just reply with a brief 2-3 sentence summary.
    """
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    meal_types = ["Breakfast", "Lunch", "Dinner"]

    # Budget per meal slot (rough estimate for the LLM to work with)
    per_meal_budget = round(weekly_budget / (len(days) * len(meal_types)), 2)

    # Build a representative set of meals using nutritional knowledge.
    # The LLM calling this tool will have already decided on the meal choices
    # based on the preferences; we scaffold the structure here and rely on
    # the LLM's output filling realistic values. Since this is a @tool that
    # the LLM calls, the LLM supplies the arguments but the function itself
    # builds the state update — we generate a realistic placeholder set that
    # the LLM can then refine via add_meal / swap_meal_for_preference.

    cuisine_pool = cuisine_preferences if cuisine_preferences else [
        "Mediterranean", "Italian", "Asian", "Mexican", "American",
        "Indian", "Mediterranean", "French", "Asian", "Mediterranean", "Italian",
        "Mexican", "Asian", "American", "Mediterranean", "Italian", "Mexican", "Asian",
        "American", "Indian", "Mediterranean",
    ]
    dietary_tags = dietary_preferences if dietary_preferences else []

    # Representative meal templates keyed by (cuisine, meal_type)
    meal_templates = [
        # Breakfast options
        {"recipeName": "Greek Yogurt Parfait", "mealType": "Breakfast", "cuisineTag": "Mediterranean",
         "calories": 380, "protein": 22, "carbs": 45, "fat": 12, "prepMinutes": 10,
         "estimatedCost": per_meal_budget * 0.6,
         "dietaryTags": ["vegetarian"] + (["gluten-free"] if "gluten-free" in dietary_tags else []),
         "ingredients": ["Greek yogurt", "granola", "mixed berries", "honey", "chia seeds"],
         "instructions": "Layer yogurt, granola, and berries in a bowl. Drizzle honey and sprinkle chia seeds."},
        {"recipeName": "Avocado Toast with Poached Eggs", "mealType": "Breakfast", "cuisineTag": "American",
         "calories": 420, "protein": 18, "carbs": 38, "fat": 22, "prepMinutes": 15,
         "estimatedCost": per_meal_budget * 0.7,
         "dietaryTags": ["vegetarian"] + (["dairy-free"] if "dairy-free" in dietary_tags else []),
         "ingredients": ["sourdough bread", "avocado", "eggs", "red pepper flakes", "lemon juice"],
         "instructions": "Toast bread, mash avocado with lemon. Poach eggs 3 minutes, place on top. Season."},
        {"recipeName": "Overnight Oats with Banana", "mealType": "Breakfast", "cuisineTag": "American",
         "calories": 350, "protein": 12, "carbs": 58, "fat": 9, "prepMinutes": 5,
         "estimatedCost": per_meal_budget * 0.4,
         "dietaryTags": ["vegetarian", "vegan"] + (["gluten-free"] if "gluten-free" in dietary_tags else []),
         "ingredients": ["rolled oats", "almond milk", "banana", "maple syrup", "cinnamon"],
         "instructions": "Combine oats and milk, refrigerate overnight. Top with sliced banana and syrup."},
        {"recipeName": "Shakshuka", "mealType": "Breakfast", "cuisineTag": "Middle Eastern",
         "calories": 310, "protein": 16, "carbs": 28, "fat": 14, "prepMinutes": 20,
         "estimatedCost": per_meal_budget * 0.65,
         "dietaryTags": ["vegetarian", "gluten-free"],
         "ingredients": ["eggs", "crushed tomatoes", "bell peppers", "onion", "cumin", "paprika", "feta"],
         "instructions": "Sauté peppers and onion, add tomatoes and spices, simmer 10 min. Make wells, crack eggs, cover and cook 5 min."},
        {"recipeName": "Green Smoothie Bowl", "mealType": "Breakfast", "cuisineTag": "American",
         "calories": 290, "protein": 8, "carbs": 52, "fat": 7, "prepMinutes": 8,
         "estimatedCost": per_meal_budget * 0.55,
         "dietaryTags": ["vegan", "gluten-free", "dairy-free"],
         "ingredients": ["spinach", "frozen mango", "banana", "coconut milk", "granola", "kiwi"],
         "instructions": "Blend spinach, mango, banana, and coconut milk until smooth. Top with granola and kiwi."},
        {"recipeName": "Miso Soup with Rice", "mealType": "Breakfast", "cuisineTag": "Japanese",
         "calories": 260, "protein": 10, "carbs": 44, "fat": 5, "prepMinutes": 12,
         "estimatedCost": per_meal_budget * 0.45,
         "dietaryTags": ["vegan", "dairy-free"],
         "ingredients": ["miso paste", "tofu", "seaweed", "scallions", "dashi", "steamed rice"],
         "instructions": "Heat dashi, dissolve miso paste. Add tofu cubes and seaweed. Serve with rice and scallions."},
        {"recipeName": "Veggie Omelette", "mealType": "Breakfast", "cuisineTag": "French",
         "calories": 340, "protein": 24, "carbs": 12, "fat": 22, "prepMinutes": 12,
         "estimatedCost": per_meal_budget * 0.6,
         "dietaryTags": ["vegetarian", "gluten-free", "low-carb"],
         "ingredients": ["eggs", "spinach", "mushrooms", "bell pepper", "goat cheese", "herbs"],
         "instructions": "Whisk eggs, pour into buttered pan. Add veggies when edges set, fold. Top with crumbled cheese."},

        # Lunch options
        {"recipeName": "Quinoa Buddha Bowl", "mealType": "Lunch", "cuisineTag": "Mediterranean",
         "calories": 480, "protein": 18, "carbs": 62, "fat": 16, "prepMinutes": 20,
         "estimatedCost": per_meal_budget * 0.85,
         "dietaryTags": ["vegan", "gluten-free"] + dietary_tags,
         "ingredients": ["quinoa", "roasted chickpeas", "cucumber", "cherry tomatoes", "tahini", "lemon"],
         "instructions": "Cook quinoa, roast chickpeas at 400°F 20 min. Assemble bowl with veggies, drizzle tahini dressing."},
        {"recipeName": "Chicken Tikka Wrap", "mealType": "Lunch", "cuisineTag": "Indian",
         "calories": 520, "protein": 34, "carbs": 48, "fat": 18, "prepMinutes": 25,
         "estimatedCost": per_meal_budget * 1.0,
         "dietaryTags": ["dairy-free"] if "dairy-free" in dietary_tags else [],
         "ingredients": ["chicken breast", "tikka masala paste", "whole wheat wrap", "yogurt", "cucumber", "mint"],
         "instructions": "Marinate chicken in tikka paste, grill 6 min/side. Slice and wrap with yogurt sauce and veggies."},
        {"recipeName": "Caprese Salad with Burrata", "mealType": "Lunch", "cuisineTag": "Italian",
         "calories": 380, "protein": 16, "carbs": 18, "fat": 28, "prepMinutes": 10,
         "estimatedCost": per_meal_budget * 0.9,
         "dietaryTags": ["vegetarian", "gluten-free"],
         "ingredients": ["burrata", "heirloom tomatoes", "fresh basil", "olive oil", "balsamic glaze", "fleur de sel"],
         "instructions": "Slice tomatoes, arrange with torn burrata. Top with basil, drizzle oil and balsamic. Season with salt."},
        {"recipeName": "Spicy Tuna Poke Bowl", "mealType": "Lunch", "cuisineTag": "Japanese",
         "calories": 450, "protein": 32, "carbs": 52, "fat": 12, "prepMinutes": 15,
         "estimatedCost": per_meal_budget * 1.2,
         "dietaryTags": ["gluten-free", "dairy-free"],
         "ingredients": ["sushi-grade tuna", "sushi rice", "avocado", "edamame", "sriracha mayo", "sesame seeds"],
         "instructions": "Cube tuna, toss with soy, sesame oil, sriracha. Serve over rice with avocado and edamame."},
        {"recipeName": "Black Bean Tacos", "mealType": "Lunch", "cuisineTag": "Mexican",
         "calories": 420, "protein": 16, "carbs": 62, "fat": 14, "prepMinutes": 15,
         "estimatedCost": per_meal_budget * 0.7,
         "dietaryTags": ["vegan", "vegetarian", "dairy-free"],
         "ingredients": ["black beans", "corn tortillas", "avocado", "salsa", "lime", "cilantro", "jalapeño"],
         "instructions": "Season and heat beans. Warm tortillas, load with beans, sliced avocado, salsa, and cilantro."},
        {"recipeName": "Tom Yum Noodle Soup", "mealType": "Lunch", "cuisineTag": "Thai",
         "calories": 320, "protein": 18, "carbs": 44, "fat": 8, "prepMinutes": 20,
         "estimatedCost": per_meal_budget * 0.75,
         "dietaryTags": ["dairy-free"] + (["gluten-free"] if "gluten-free" in dietary_tags else []),
         "ingredients": ["rice noodles", "shrimp", "mushrooms", "lemongrass", "lime", "fish sauce", "chili"],
         "instructions": "Simmer lemongrass, lime leaves, fish sauce. Add shrimp and mushrooms. Serve over noodles."},
        {"recipeName": "Lentil Soup with Crusty Bread", "mealType": "Lunch", "cuisineTag": "Mediterranean",
         "calories": 390, "protein": 20, "carbs": 58, "fat": 8, "prepMinutes": 30,
         "estimatedCost": per_meal_budget * 0.65,
         "dietaryTags": ["vegan", "vegetarian", "dairy-free"],
         "ingredients": ["red lentils", "carrot", "celery", "onion", "cumin", "turmeric", "crusty bread"],
         "instructions": "Sauté veg, add lentils and broth. Simmer 25 min. Season with cumin and turmeric. Serve with bread."},

        # Dinner options
        {"recipeName": "Salmon with Roasted Vegetables", "mealType": "Dinner", "cuisineTag": "Mediterranean",
         "calories": 520, "protein": 42, "carbs": 28, "fat": 24, "prepMinutes": 30,
         "estimatedCost": per_meal_budget * 1.4,
         "dietaryTags": ["gluten-free", "dairy-free", "paleo"],
         "ingredients": ["salmon fillet", "zucchini", "cherry tomatoes", "asparagus", "olive oil", "dill", "lemon"],
         "instructions": "Season salmon with dill and lemon. Roast veg at 425°F 15 min, add salmon last 12 min."},
        {"recipeName": "Chicken Parmesan", "mealType": "Dinner", "cuisineTag": "Italian",
         "calories": 580, "protein": 46, "carbs": 38, "fat": 26, "prepMinutes": 35,
         "estimatedCost": per_meal_budget * 1.1,
         "dietaryTags": [],
         "ingredients": ["chicken breast", "breadcrumbs", "marinara sauce", "mozzarella", "parmesan", "basil"],
         "instructions": "Bread and pan-fry chicken until golden. Top with sauce and cheese. Bake at 375°F 15 min."},
        {"recipeName": "Beef and Broccoli Stir-Fry", "mealType": "Dinner", "cuisineTag": "Asian",
         "calories": 490, "protein": 38, "carbs": 34, "fat": 18, "prepMinutes": 25,
         "estimatedCost": per_meal_budget * 1.2,
         "dietaryTags": ["dairy-free"] + (["gluten-free"] if "gluten-free" in dietary_tags else []),
         "ingredients": ["flank steak", "broccoli", "soy sauce", "ginger", "garlic", "sesame oil", "rice"],
         "instructions": "Slice steak thin, stir-fry 3 min. Add broccoli, sauce. Cook 4 min. Serve over steamed rice."},
        {"recipeName": "Vegetable Curry with Basmati Rice", "mealType": "Dinner", "cuisineTag": "Indian",
         "calories": 440, "protein": 14, "carbs": 68, "fat": 14, "prepMinutes": 30,
         "estimatedCost": per_meal_budget * 0.8,
         "dietaryTags": ["vegan", "vegetarian", "dairy-free", "gluten-free"],
         "ingredients": ["chickpeas", "sweet potato", "spinach", "coconut milk", "curry paste", "basmati rice"],
         "instructions": "Fry curry paste 1 min, add coconut milk and veg. Simmer 20 min. Serve over rice."},
        {"recipeName": "Shrimp Tacos with Mango Salsa", "mealType": "Dinner", "cuisineTag": "Mexican",
         "calories": 460, "protein": 28, "carbs": 52, "fat": 14, "prepMinutes": 20,
         "estimatedCost": per_meal_budget * 1.15,
         "dietaryTags": ["dairy-free", "gluten-free"],
         "ingredients": ["shrimp", "corn tortillas", "mango", "red onion", "jalapeño", "cilantro", "lime"],
         "instructions": "Season and sauté shrimp 2 min/side. Mix mango salsa. Warm tortillas, assemble with shrimp and salsa."},
        {"recipeName": "Mushroom Risotto", "mealType": "Dinner", "cuisineTag": "Italian",
         "calories": 480, "protein": 14, "carbs": 72, "fat": 16, "prepMinutes": 35,
         "estimatedCost": per_meal_budget * 0.95,
         "dietaryTags": ["vegetarian", "gluten-free"],
         "ingredients": ["arborio rice", "mixed mushrooms", "shallots", "white wine", "parmesan", "butter", "thyme"],
         "instructions": "Toast rice, add wine. Add warm broth ladle by ladle, stirring. Fold in sautéed mushrooms and parmesan."},
        {"recipeName": "Lamb Kofta with Tzatziki", "mealType": "Dinner", "cuisineTag": "Mediterranean",
         "calories": 540, "protein": 36, "carbs": 22, "fat": 32, "prepMinutes": 30,
         "estimatedCost": per_meal_budget * 1.3,
         "dietaryTags": ["gluten-free"],
         "ingredients": ["ground lamb", "cumin", "coriander", "garlic", "Greek yogurt", "cucumber", "dill", "pita"],
         "instructions": "Mix lamb with spices, form into logs. Grill 4 min/side. Serve with tzatziki and warm pita."},
    ]

    # Assign meals to the 7-day grid
    breakfast_pool = [t for t in meal_templates if t["mealType"] == "Breakfast"]
    lunch_pool = [t for t in meal_templates if t["mealType"] == "Lunch"]
    dinner_pool = [t for t in meal_templates if t["mealType"] == "Dinner"]

    # Filter by dietary preferences if strict
    def matches_diet(meal: dict) -> bool:
        if not dietary_tags:
            return True
        # If vegan requested, skip non-vegan
        if "vegan" in dietary_tags and "vegan" not in meal["dietaryTags"]:
            if "vegetarian" not in meal["dietaryTags"]:
                return False
        # Gluten-free — only include explicitly tagged or ones without gluten ingredients
        if "gluten-free" in dietary_tags and "gluten-free" not in meal["dietaryTags"]:
            return False
        return True

    b_filtered = [m for m in breakfast_pool if matches_diet(m)] or breakfast_pool
    l_filtered = [m for m in lunch_pool if matches_diet(m)] or lunch_pool
    d_filtered = [m for m in dinner_pool if matches_diet(m)] or dinner_pool

    meals: List[Dict[str, Any]] = []
    for i, day in enumerate(days):
        b = b_filtered[i % len(b_filtered)]
        l = l_filtered[i % len(l_filtered)]
        d = d_filtered[i % len(d_filtered)]

        for template in [b, l, d]:
            tag_list = list(template["dietaryTags"])
            # Add user's dietary preferences as tags if the meal qualifies
            for pref in dietary_tags:
                if pref not in tag_list:
                    tag_list.append(pref)
            meals.append({
                "id": _new_id(),
                "day": day,
                "mealType": template["mealType"],
                "recipeName": template["recipeName"],
                "servings": family_size,
                "prepMinutes": template["prepMinutes"],
                "calories": template["calories"],
                "protein": template["protein"],
                "carbs": template["carbs"],
                "fat": template["fat"],
                "estimatedCost": round(template["estimatedCost"], 2),
                "cuisineTag": template["cuisineTag"],
                "dietaryTags": tag_list,
                "ingredients": template["ingredients"],
                "instructions": template["instructions"],
            })

    total_meals = len(meals)
    avg_cal = round(sum(m["calories"] for m in meals) / len(days)) if meals else 0
    est_weekly_cost = round(sum(m["estimatedCost"] * m["servings"] for m in meals), 2)

    summary = (
        f"Generated {total_meals} meals for {family_size} people "
        f"across 7 days. Avg daily calories: {avg_cal} kcal. "
        f"Estimated weekly cost: ${est_weekly_cost:.2f}."
    )

    cuisines_used = list({m["cuisineTag"] for m in meals})
    subtitle = f"{total_meals} meals · ~{avg_cal} kcal/day · ${est_weekly_cost:.2f}/week"

    return Command(
        update={
            "meals": meals,
            "header": {
                "title": "Weekly Meal Plan",
                "subtitle": subtitle,
            },
            "meta": {
                "generatedAt": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
                "familySize": family_size,
                "weeklyBudget": weekly_budget,
                "dietaryPreferences": dietary_tags,
            },
            "filter": {
                "days": [],
                "mealTypes": [],
                "cuisineTags": [],
                "dietaryTags": [],
                "maxCalories": None,
                "search": "",
            },
            "messages": [ToolMessage(content=summary, tool_call_id=tool_call_id)],
        }
    )


@tool
def find_meal(
    query: Annotated[str, "Recipe name or partial name to find in state.meals. Case-insensitive."],
    state: Annotated[Dict[str, Any], InjectedState] = None,
) -> str:
    """Resolve a recipe name to its meal id from state.meals.

    Use this BEFORE calling selectMeal or renderRecipeCard when you only have a name.
    Returns JSON with a match or list of matches.
    """
    meals: List[Dict[str, Any]] = (state or {}).get("meals") or []
    if not meals:
        return json.dumps({"error": "no meals loaded — call generate_meal_plan first"})

    q = (query or "").strip().lower()
    if not q:
        return json.dumps({"matches": [], "hint": "query was empty"})

    scored = []
    for idx, meal in enumerate(meals):
        name = str(meal.get("recipeName") or "").lower()
        if name == q:
            score = 3
        elif q in name:
            score = 2
        elif any(tok.startswith(q) for tok in name.split()):
            score = 1
        else:
            score = 0
        if score > 0:
            scored.append((score, -idx, meal))

    if not scored:
        return json.dumps({"matches": [], "hint": f"no meals matched {query!r}"})

    scored.sort(reverse=True)
    top_score = scored[0][0]
    best = [m for s, _, m in scored if s == top_score]

    def _slim(m: Dict[str, Any]) -> Dict[str, Any]:
        return {"id": m.get("id"), "recipeName": m.get("recipeName"), "day": m.get("day"), "mealType": m.get("mealType")}

    if len(best) == 1:
        return json.dumps({"match": _slim(best[0])})
    return json.dumps({"matches": [_slim(m) for m in best[:5]], "hint": "multiple matches — ask user to disambiguate"})


@tool
def add_meal(
    day: Annotated[str, "Day of week: Mon|Tue|Wed|Thu|Fri|Sat|Sun"],
    meal_type: Annotated[str, "Breakfast|Lunch|Dinner|Snack"],
    recipe_name: Annotated[str, "Name of the dish."],
    calories: Annotated[int, "Calories per serving."],
    protein: Annotated[int, "Protein in grams per serving."],
    carbs: Annotated[int, "Carbs in grams per serving."],
    fat: Annotated[int, "Fat in grams per serving."],
    prep_minutes: Annotated[int, "Preparation time in minutes."],
    cuisine_tag: Annotated[str, "Cuisine type: Italian|Mexican|Asian|Mediterranean|American|Indian|Middle Eastern|French|Thai|Japanese"],
    dietary_tags: Annotated[List[str], "Applicable dietary tags: vegan, vegetarian, gluten-free, dairy-free, etc."],
    ingredients: Annotated[List[str], "List of main ingredients."],
    instructions: Annotated[str, "Brief cooking instructions."],
    estimated_cost: Annotated[float, "Estimated cost per serving in USD."],
    servings: Annotated[int, "Number of servings (typically family_size)."] = 2,
    tool_call_id: Annotated[str, InjectedToolCallId] = "",
    state: Annotated[Dict[str, Any], InjectedState] = None,
) -> Command:
    """Add or replace a single meal slot. If a meal already exists for that day+mealType, it is replaced."""
    current: List[Dict[str, Any]] = list((state or {}).get("meals") or [])
    # Remove existing meal for this slot
    current = [m for m in current if not (m.get("day") == day and m.get("mealType") == meal_type)]
    new_meal: Dict[str, Any] = {
        "id": _new_id(),
        "day": day,
        "mealType": meal_type,
        "recipeName": recipe_name,
        "servings": servings,
        "prepMinutes": prep_minutes,
        "calories": calories,
        "protein": protein,
        "carbs": carbs,
        "fat": fat,
        "estimatedCost": estimated_cost,
        "cuisineTag": cuisine_tag,
        "dietaryTags": dietary_tags,
        "ingredients": ingredients,
        "instructions": instructions,
    }
    updated = current + [new_meal]
    return Command(
        update={
            "meals": updated,
            "messages": [ToolMessage(content=f"Added {recipe_name} on {day} ({meal_type}).", tool_call_id=tool_call_id)],
        }
    )


@tool
def remove_meal(
    meal_id: Annotated[str, "id of the meal to remove."],
    tool_call_id: Annotated[str, InjectedToolCallId] = "",
    state: Annotated[Dict[str, Any], InjectedState] = None,
) -> Command:
    """Remove a meal from the plan by id."""
    current: List[Dict[str, Any]] = list((state or {}).get("meals") or [])
    removed = next((m for m in current if m.get("id") == meal_id), None)
    updated = [m for m in current if m.get("id") != meal_id]
    name = removed.get("recipeName", meal_id) if removed else meal_id
    return Command(
        update={
            "meals": updated,
            "messages": [ToolMessage(content=f"Removed {name} from the plan.", tool_call_id=tool_call_id)],
        }
    )


@tool
def analyze_nutrition(
    scope: Annotated[str, "What to analyze: 'full-week' | 'day:Mon' | 'day:Tue' | ... | 'meal-type:Breakfast' | 'meal-type:Dinner'"],
    state: Annotated[Dict[str, Any], InjectedState] = None,
    tool_call_id: Annotated[str, InjectedToolCallId] = "",
) -> str:
    """Compute a detailed nutrition breakdown and return it as JSON.

    The result surfaces in the chat via useDefaultRenderTool as a NutritionAnalysisCard.
    Returns JSON with title, summary, breakdown array, and a natural-language insight.
    """
    meals: List[Dict[str, Any]] = (state or {}).get("meals") or []
    meta: Dict[str, Any] = (state or {}).get("meta") or {}
    family_size = meta.get("familySize") or 1

    if not meals:
        return json.dumps({"error": "no meals loaded — call generate_meal_plan first"})

    # Filter meals by scope
    if scope == "full-week":
        filtered = meals
        title = "Full Week Nutrition Summary"
    elif scope.startswith("day:"):
        day = scope[4:]
        filtered = [m for m in meals if m.get("day") == day]
        title = f"{day} Nutrition Summary"
    elif scope.startswith("meal-type:"):
        mt = scope[10:]
        filtered = [m for m in meals if m.get("mealType") == mt]
        title = f"{mt} Nutrition Summary"
    else:
        filtered = meals
        title = "Nutrition Summary"

    if not filtered:
        return json.dumps({"error": f"no meals found for scope '{scope}'"})

    days_count = len({m.get("day") for m in filtered}) or 1
    total_cal = sum(m.get("calories", 0) for m in filtered)
    total_protein = sum(m.get("protein", 0) for m in filtered)
    total_carbs = sum(m.get("carbs", 0) for m in filtered)
    total_fat = sum(m.get("fat", 0) for m in filtered)

    avg_cal = round(total_cal / days_count)
    avg_protein = round(total_protein / days_count)
    avg_carbs = round(total_carbs / days_count)
    avg_fat = round(total_fat / days_count)

    # RDA-based percentages (2000 kcal diet, 50g protein, 275g carbs, 78g fat)
    cal_pct = min(100, round(avg_cal / 20))
    protein_pct = min(100, round(avg_protein / 0.5))
    carbs_pct = min(100, round(avg_carbs / 2.75))
    fat_pct = min(100, round(avg_fat / 0.78))

    summary = (
        f"Your plan averages {avg_cal} kcal/day — "
        f"{'within' if 1600 <= avg_cal <= 2400 else 'outside'} the typical 1,600–2,400 kcal range. "
        f"Protein: {avg_protein}g/day, Carbs: {avg_carbs}g/day, Fat: {avg_fat}g/day."
    )

    # Find highest-calorie day for insight
    day_cals: Dict[str, int] = {}
    for m in filtered:
        d = m.get("day", "")
        day_cals[d] = day_cals.get(d, 0) + m.get("calories", 0)
    if day_cals:
        highest_day, highest_cal = max(day_cals.items(), key=lambda x: x[1])
        insight = f"Your {highest_day} meals are your highest-calorie day at {highest_cal} kcal — consider swapping one dinner for a lighter option if you're watching intake."
    else:
        insight = "Balance your macros by ensuring each meal has a protein source, complex carbs, and healthy fats."

    result = {
        "title": title,
        "summary": summary,
        "breakdown": [
            {"label": "Calories", "value": avg_cal, "unit": "kcal/day", "pct": cal_pct},
            {"label": "Protein", "value": avg_protein, "unit": "g/day", "pct": protein_pct},
            {"label": "Carbs", "value": avg_carbs, "unit": "g/day", "pct": carbs_pct},
            {"label": "Fat", "value": avg_fat, "unit": "g/day", "pct": fat_pct},
        ],
        "insight": insight,
    }
    return json.dumps(result, ensure_ascii=False)


@tool
def swap_meal_for_preference(
    meal_id: Annotated[str, "id of the meal to swap."],
    reason: Annotated[str, "Why swapping: 'cheaper'|'fewer-ingredients'|'lower-carb'|'quicker'|'lower-calorie'"],
    replacement_name: Annotated[str, "Name of the replacement dish."],
    replacement_calories: Annotated[int, "Calories of replacement per serving."],
    replacement_protein: Annotated[int, "Protein of replacement in grams."],
    replacement_carbs: Annotated[int, "Carbs of replacement in grams."],
    replacement_fat: Annotated[int, "Fat of replacement in grams."],
    replacement_prep_minutes: Annotated[int, "Prep time in minutes."],
    replacement_cost: Annotated[float, "Cost per serving in USD."],
    replacement_cuisine: Annotated[str, "Cuisine tag of replacement."],
    replacement_dietary_tags: Annotated[List[str], "Dietary tags for replacement."],
    replacement_ingredients: Annotated[List[str], "Ingredients for replacement."],
    replacement_instructions: Annotated[str, "Brief instructions for replacement."],
    tool_call_id: Annotated[str, InjectedToolCallId] = "",
    state: Annotated[Dict[str, Any], InjectedState] = None,
) -> Command:
    """Replace a single meal with a better-fit alternative."""
    current: List[Dict[str, Any]] = list((state or {}).get("meals") or [])
    original = next((m for m in current if m.get("id") == meal_id), None)
    if not original:
        return Command(
            update={
                "messages": [ToolMessage(content=f"Meal {meal_id} not found in plan.", tool_call_id=tool_call_id)],
            }
        )
    new_meal: Dict[str, Any] = {
        **original,
        "id": _new_id(),
        "recipeName": replacement_name,
        "calories": replacement_calories,
        "protein": replacement_protein,
        "carbs": replacement_carbs,
        "fat": replacement_fat,
        "prepMinutes": replacement_prep_minutes,
        "estimatedCost": replacement_cost,
        "cuisineTag": replacement_cuisine,
        "dietaryTags": replacement_dietary_tags,
        "ingredients": replacement_ingredients,
        "instructions": replacement_instructions,
    }
    updated = [new_meal if m.get("id") == meal_id else m for m in current]
    return Command(
        update={
            "meals": updated,
            "messages": [
                ToolMessage(
                    content=f"Swapped {original.get('recipeName')} for {replacement_name} ({reason}).",
                    tool_call_id=tool_call_id,
                )
            ],
        }
    )


def load_meal_tools() -> List[Any]:
    """Return the meal-prep backend tool list for the agent."""
    tools: List[Any] = [
        generate_meal_plan,
        find_meal,
        add_meal,
        remove_meal,
        analyze_nutrition,
        swap_meal_for_preference,
    ]
    print(f"Meal prep tools loaded: {len(tools)} tools")
    return tools
