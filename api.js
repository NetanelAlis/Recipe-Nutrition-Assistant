import axios from 'axios';

const SEARCH_RECIPES_URL = 'https://api.spoonacular.com/recipes/complexSearch';
const GET_RECIPE_URL = 'https://api.spoonacular.com/recipes';
const GET_NUTRITIONAL_INFO_URL = 'https://api.calorieninjas.com/v1/nutrition';
const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY;
const CALORIES_NINJAS_API_KEY = process.env.CALORIES_NINJAS_API_KEY;

export async function searchRecipes(args) {
  console.log('searchRecipes called');
  const params = {
    apiKey: SPOONACULAR_API_KEY,
    addRecipeInformation: 'true',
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

export async function getRecipeDetails(recipeId) {
  const params = {
    apiKey: SPOONACULAR_API_KEY,
  };

  try {
    const response = await axios.get(
      `${GET_RECIPE_URL}/${recipeId}/information`,
      { params: params }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching recipe details:', error);
    throw new Error(`Failed to fetch recipe details for ID ${recipeId}.`);
  }
}

export async function getNutritionalInfo(searchQuery) {
  try {
    const res = await axios.get(GET_NUTRITIONAL_INFO_URL, {
      headers: {
        'Content-Type': 'application/json',
        'x-Api-Key': CALORIES_NINJAS_API_KEY,
      },
      params: { query: searchQuery },
    });
    return res.data;
  } catch (error) {
    console.error('Error fetching nutritional information:', error);
    throw new Error(
      `Failed to fetch nutritional information for query ${searchQuery}.`
    );
  }
}
