export function convertSearchRecipesResponseTotoLlmPayload(apiResponse) {
  return {
    totalResults: apiResponse.totalResults ?? 0,
    returned: apiResponse.number ?? apiResponse.results?.length ?? 0,
    results: (apiResponse.results ?? []).map((r) => ({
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
