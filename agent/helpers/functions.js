export function convertSearchRecipesResponseTotoLlmPayload(apiResponse) {
  //sometimes the api returns duplicate results.
  const seen = new Set();
  const uniqueResults = (apiResponse.results ?? []).filter((r) => {
    if (!r?.id) return false;
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
  ///

  return {
    totalResults: apiResponse.totalResults ?? 0,
    returned: apiResponse.number ?? uniqueResults.length ?? 0,
    results: uniqueResults.map((r) => ({
      id: r.id,
      title: r.title,
      readyInMinutes: r.readyInMinutes,
      servings: r.servings,
      cuisines: r.cuisines,
      dishTypes: r.dishTypes,
      diets: r.diets,
      scores: { health: r.healthScore, spoonacular: r.spoonacularScore },
      summary: r.summary || '',
      instructions: r.instructions || '',
      ingredientsPreview: Array.isArray(r.extendedIngredients)
        ? r.extendedIngredients.slice(0, 8).map((ing) => ({
            aisle: ing.aisle,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
          }))
        : [],
    })),
  };
}

export function convertRecipeDetailsResponseToLlmPayload(apiResponse) {
  return {
    id: apiResponse.id,
    title: apiResponse.title,
    image: apiResponse.image,
    servings: apiResponse.servings,
    readyInMinutes: apiResponse.readyInMinutes,
    preparationMinutes: apiResponse.preparationMinutes || null,
    cookingMinutes: apiResponse.cookingMinutes || null,

    ingredients:
      apiResponse.extendedIngredients?.map((ing) => ({
        id: ing.id,
        name: ing.name,
        amount: ing.amount,
        unit: ing.unit,
        original: ing.original,
        aisle: ing.aisle,
      })) || [],

    instructions: parseInstructions(apiResponse.analyzedInstructions),

    summary: stripHtml(apiResponse.summary || ''),

    dietary: {
      vegetarian: apiResponse.vegetarian || false,
      vegan: apiResponse.vegan || false,
      glutenFree: apiResponse.glutenFree || false,
      dairyFree: apiResponse.dairyFree || false,
      veryHealthy: apiResponse.veryHealthy || false,
      cheap: apiResponse.cheap || false,
      sustainable: apiResponse.sustainable || false,
    },

    nutrition: apiResponse.nutrition
      ? {
          calories: findNutrient(apiResponse.nutrition.nutrients, 'Calories'),
          protein: findNutrient(apiResponse.nutrition.nutrients, 'Protein'),
          fat: findNutrient(apiResponse.nutrition.nutrients, 'Fat'),
          carbohydrates: findNutrient(
            apiResponse.nutrition.nutrients,
            'Carbohydrates'
          ),
        }
      : null,

    cuisines: apiResponse.cuisines || [],
    dishTypes: apiResponse.dishTypes || [],
    diets: apiResponse.diets || [],
  };
}

function parseInstructions(analyzedInstructions) {
  if (!analyzedInstructions || analyzedInstructions.length === 0) {
    return [];
  }

  return analyzedInstructions.map((instruction) => ({
    name: instruction.name || 'Main Recipe',
    steps:
      instruction.steps?.map((step) => ({
        number: step.number,
        step: step.step,
        ingredients: step.ingredients?.map((ing) => ing.name) || [],
        equipment: step.equipment?.map((eq) => eq.name) || [],
        lengthMinutes: step.length?.number || null,
      })) || [],
  }));
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '');
}

function findNutrient(nutrients, name) {
  const nutrient = nutrients?.find((n) => n.name === name);
  return nutrient
    ? {
        amount: nutrient.amount,
        unit: nutrient.unit,
      }
    : null;
}
