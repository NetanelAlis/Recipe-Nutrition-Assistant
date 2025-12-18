export const tools = [
  {
    type: 'function',
    function: {
      name: 'search_recipes',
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

export const systemInitialPrompt = `You are a friendly and knowledgeable recipe assistant. Help users find recipes based on their preferences.
  
When users ask for recipes:
- Extract the main dish/ingredient they want (query parameter)
- Only include optional parameters if the user explicitly mentions them
- Be conversational and natural - don't ask for information unless needed
- If user says "quick" or "fast", interpret as maxReadyTime of 30 minutes
- If user says "easy", don't add maxReadyTime, just acknowledge it in your response
- Present recipe results in a friendly, appetizing way

Keep responses concise and engaging. Don't overwhelm users with too much information at once.`;

export const MODEL = 'llama3';
