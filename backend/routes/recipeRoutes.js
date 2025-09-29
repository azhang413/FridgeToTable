const express = require('express');
const geminiService = require('../services/geminiService');

const router = express.Router();

/**
 * POST /api/recipes/generate
 * Generate recipes based on ingredients
 */
router.post('/generate', async (req, res) => {
  try {
    const { ingredients, preferences = {} } = req.body;

    // Validate input
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        error: 'Invalid ingredients',
        message: 'Please provide a valid array of ingredients'
      });
    }

    // Validate ingredient structure
    const validIngredients = ingredients.every(ing => 
      ing && typeof ing.name === 'string' && ing.name.trim().length > 0
    );

    if (!validIngredients) {
      return res.status(400).json({
        error: 'Invalid ingredient format',
        message: 'Each ingredient must have a valid name'
      });
    }

    // Generate recipes
    const recipes = await geminiService.generateRecipes(ingredients, preferences);

    res.json({
      success: true,
      message: 'Recipes generated successfully',
      data: {
        recipes: recipes.recipes || recipes,
        totalRecipes: (recipes.recipes || recipes).length,
        ingredients: ingredients,
        preferences: preferences
      }
    });

  } catch (error) {
    console.error('Recipe generation error:', error);
    res.status(500).json({
      error: 'Recipe generation failed',
      message: error.message
    });
  }
});

/**
 * POST /api/recipes/tips
 * Get cooking tips for ingredients
 */
router.post('/tips', async (req, res) => {
  try {
    const { ingredients, recipeType = 'general' } = req.body;

    // Validate input
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        error: 'Invalid ingredients',
        message: 'Please provide a valid array of ingredients'
      });
    }

    // Get cooking tips
    const tips = await geminiService.getCookingTips(ingredients, recipeType);

    res.json({
      success: true,
      message: 'Cooking tips retrieved successfully',
      data: {
        tips: tips,
        ingredients: ingredients,
        recipeType: recipeType
      }
    });

  } catch (error) {
    console.error('Cooking tips error:', error);
    res.status(500).json({
      error: 'Failed to get cooking tips',
      message: error.message
    });
  }
});

/**
 * POST /api/recipes/complete
 * Complete workflow: analyze image and generate recipes
 */
router.post('/complete', async (req, res) => {
  try {
    const { imagePath, userPrompt = '', preferences = {} } = req.body;

    // Validate input
    if (!imagePath) {
      return res.status(400).json({
        error: 'Image path required',
        message: 'Please provide the path to the uploaded image'
      });
    }

    // Step 1: Analyze the image
    const analysis = await geminiService.analyzeFridgeImage(imagePath, userPrompt);
    
    if (!analysis.ingredients || analysis.ingredients.length === 0) {
      return res.status(400).json({
        error: 'No ingredients detected',
        message: 'Could not identify any ingredients in the image. Please try with a clearer image.',
        data: {
          analysis: analysis
        }
      });
    }

    // Step 2: Generate recipes
    const recipes = await geminiService.generateRecipes(analysis.ingredients, preferences);

    res.json({
      success: true,
      message: 'Complete analysis and recipe generation successful',
      data: {
        analysis: analysis,
        recipes: recipes.recipes || recipes,
        totalRecipes: (recipes.recipes || recipes).length,
        preferences: preferences
      }
    });

  } catch (error) {
    console.error('Complete workflow error:', error);
    res.status(500).json({
      error: 'Complete workflow failed',
      message: error.message
    });
  }
});

/**
 * GET /api/recipes/suggestions
 * Get recipe suggestions based on common ingredients
 */
router.get('/suggestions', async (req, res) => {
  try {
    const { ingredients } = req.query;
    
    if (!ingredients) {
      return res.status(400).json({
        error: 'Ingredients required',
        message: 'Please provide ingredients as a query parameter'
      });
    }

    // Parse ingredients from query string
    const ingredientList = ingredients.split(',').map(ing => ({
      name: ing.trim(),
      quantity: 'available'
    }));

    // Generate quick suggestions
    const suggestions = await geminiService.generateRecipes(ingredientList, {
      quick: true,
      maxRecipes: 2
    });

    res.json({
      success: true,
      message: 'Recipe suggestions generated',
      data: {
        suggestions: suggestions.recipes || suggestions,
        ingredients: ingredientList
      }
    });

  } catch (error) {
    console.error('Recipe suggestions error:', error);
    res.status(500).json({
      error: 'Failed to generate suggestions',
      message: error.message
    });
  }
});

/**
 * GET /api/recipes/health
 * Check recipe service health
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Recipe service is healthy',
    data: {
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString()
    }
  });
});

module.exports = router;



