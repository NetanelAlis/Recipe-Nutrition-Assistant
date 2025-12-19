import axios from 'axios';

const SEARCH_RECIPES_URL = 'https://api.spoonacular.com/recipes/complexSearch';
const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;

export async function searchRecipes(args) {
  const params = {
    apiKey: SPOONACULAR_API_KEY,
    addRecipeInformation: 'true',
    fillIngredients: 'true',
    number: String(args.number ?? 5),
  };

  if (args.query) params.query = args.query;
  if (args.cuisine) params.cuisine = args.cuisine;
  if (args.diet) params.diet = args.diet;
  if (args.intolerances) params.intolerances = args.intolerances;
  if (args.type) params.type = args.type;
  if (args.maxReadyTime) params.maxReadyTime = args.maxReadyTime;
  if (args.maxCalories) params.maxCalories = args.maxCalories;

  try {
    const response = await axios.get(SEARCH_RECIPES_URL, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching recipes:', error);
    throw new Error('Failed to fetch recipes from Spoonacular API.');
  }
}

//NOTE to do for tomorrow the agent should show thw whole recipe not only the summary
