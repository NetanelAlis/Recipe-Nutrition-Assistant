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
  {
    type: 'function',
    function: {
      name: 'getRecipeDetails',
      description:
        'Get detailed information about a specific recipe by its ID. Use this when the user wants more details about a recipe that was shown in previous search results (e.g., "Show me the first recipe", "I want the tomato sauce pasta recipe", "Get recipe number 3").',
      parameters: {
        type: 'object',
        properties: {
          recipeId: {
            type: 'integer',
            description:
              'The unique ID of the recipe from the search results. This should match one of the recipe IDs shown in ome of the previous searches.',
          },
        },
        required: ['recipeId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getNutritionalInfo',
      description:
        'Get nutritional information about a specific food item. Use this when the user asks for nutritional details about an ingredient or food (e.g., "What are the calories in an apple?", "How much protein is in chicken breast?", "Nutritional info for broccoli").',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'a string containing food or drink items. If the user asks to calculate a specific quantity, you may prefix a quantity before an item. For example, 3 tomatoes or 1lb beef brisket. If no quantity is specified, the default quantity is 100 grams and you do not need to specify the quantity. Queries cannot exceed 1500 characters.',
          },
        },
        required: ['query'],
      },
    },
  },
];
