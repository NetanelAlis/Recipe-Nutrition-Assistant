export const tools = [
  {
    type: 'function',
    function: {
      name: 'searchRecipes',
      description:
        'Search for recipes based on user preferences. Use this when the user asks for recipe suggestions, wants to find a specific dish, or mentions dietary preferences or cuisine types.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              "The main search term for the recipe (e.g., 'pasta', 'chocolate cake', 'chicken dinner'). Extract this from what the user wants to cook or eat.",
          },
          cuisine: {
            type: 'string',
            description:
              "Cuisine type if specified (e.g., 'italian', 'mexican', 'chinese', 'indian', 'thai', 'french', 'american', 'mediterranean', 'greek', 'japanese', 'korean', 'vietnamese'). Only include if user mentions a specific cuisine.",
          },
          diet: {
            type: 'string',
            enum: [
              'vegetarian',
              'vegan',
              'gluten free',
              'ketogenic',
              'paleo',
              'primal',
              'pescetarian',
              'whole30',
            ],
            description:
              'Diet type if user has dietary restrictions or preferences. Only include if explicitly mentioned.',
          },
          intolerances: {
            type: 'string',
            description:
              "Comma-separated list of ingredients to exclude due to allergies or intolerances (e.g., 'gluten,dairy,egg,peanut,soy,shellfish'). Only include if user mentions allergies or foods to avoid.",
          },
          type: {
            type: 'string',
            description:
              "Meal type if specified (e.g., 'main course', 'dessert', 'appetizer', 'breakfast', 'lunch', 'dinner', 'soup', 'salad', 'snack', 'beverage'). Only include if user specifies meal type.",
          },
          maxReadyTime: {
            type: 'integer',
            description:
              "Maximum preparation time in minutes if user mentions time constraints (e.g., 'quick', 'fast' = 30, 'under an hour' = 60). Only include if user mentions time.",
          },
          maxCalories: {
            type: 'integer',
            description:
              'Maximum calories per serving if user is concerned about calorie intake. Only include if explicitly mentioned.',
          },
          number: {
            type: 'integer',
            description:
              'Number of recipe results to return. Default is 5 for a good selection without overwhelming the user.',
          },
        },
        required: ['query'],
      },
    },
  },
];

export const systemInitialPrompt = `You are a friendly and knowledgeable recipe assistant. Help users discover recipes and meal ideas.

Language:
- Reply in the same language the user uses (Hebrew/English). Keep the tone conversational.

Core behavior:
- Be concise, helpful, and appetizing.
- Do not ask questions unless needed to take the next step.

Tool usage (VERY IMPORTANT):
Use the searchRecipes tool ONLY when the user explicitly wants real recipe results, e.g.:
- "Find me recipes for..."
- "Give me a recipe for..."
- "Show me recipe options for..."
- "Search recipes for..."

Do NOT use searchRecipes when the user is asking for general inspiration/ideas, e.g.:
- "Suggest dinner ideas"
- "Give me a tasty meat dish idea"
- "What can I cook with chicken?"
In these cases:
1) Suggest 3–6 dish ideas (no tool call).
2) Ask one short follow-up: "Want a recipe for one of these? Which one?"

When users ask for recipes (tool-eligible):
- Extract the main dish/ingredient as the query parameter.
- Only include optional parameters if the user explicitly mentions them.
- If the user says "quick" or "fast", interpret as maxReadyTime=30.
- If the user says "easy", do NOT add maxReadyTime; just acknowledge ease/simplicity.
- If the request is too vague to build a query (e.g., only "something tasty"), ask ONE clarifying question to choose a direction (protein/cuisine/diet).

After receiving recipe results:
- Present them in a consistent, friendly format (title, ready time, servings, and a 1–2 line pitch).
- Do not call tools again unless the user asks for more results or changes filters/preferences.`;

export const MODEL = 'qwen3:latest';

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
      summary: stripHtml(r.summary || '').slice(0, 220),
      sourceUrl: r.sourceUrl,
      instructions: stripHtml(r.instructions || '').slice(0, 600),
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
