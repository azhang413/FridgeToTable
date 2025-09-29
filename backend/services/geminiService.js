const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
  }

  /**
   * Analyze a fridge image to identify ingredients
   * @param {string} imagePath - Path to the uploaded image
   * @param {string} userPrompt - Optional user prompt for analysis
   * @returns {Object} Analysis result with ingredients
   */
  async analyzeFridgeImage(imagePath, userPrompt = '') {
    try {
      // Read the image file
      const imageBuffer = fs.readFileSync(imagePath);
      const imageBase64 = imageBuffer.toString('base64');
      
      // Determine file extension
      const ext = path.extname(imagePath).toLowerCase();
      const mimeType = this.getMimeType(ext);

      // Create the prompt
      const prompt = userPrompt || `
        Analyze this image of a refrigerator or food storage area. 
        Identify all visible ingredients and food items. 
        For each ingredient, provide:
        1. Name of the ingredient
        2. Estimated quantity (if visible)
        3. Condition/freshness (if apparent)
        4. Location in the image
        
        Return the response as a JSON object with this structure:
        {
          "ingredients": [
            {
              "name": "ingredient name",
              "quantity": "estimated quantity",
              "condition": "fresh/good/needs attention",
              "location": "where in the image"
            }
          ],
          "summary": "Brief summary of what you found",
          "confidence": "high/medium/low"
        }
      `;

      // Generate content with image
      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType
          }
        }
      ]);

      const response = await result.response;
      const text = response.text();
      
      // Try to parse JSON response
      try {
        const analysis = JSON.parse(text);
        return analysis;
      } catch (parseError) {
        // If JSON parsing fails, return structured response
        return {
          ingredients: this.extractIngredientsFromText(text),
          summary: text,
          confidence: 'medium'
        };
      }

    } catch (error) {
      console.error('Error analyzing fridge image:', error);
      throw new Error(`Failed to analyze image: ${error.message}`);
    }
  }

  /**
   * Generate recipes based on ingredients
   * @param {Array} ingredients - Array of ingredient objects
   * @param {Object} preferences - User preferences
   * @returns {Object} Generated recipes
   */
  async generateRecipes(ingredients, preferences = {}) {
    try {
      const ingredientList = ingredients.map(ing => 
        `${ing.name} (${ing.quantity || 'available'})`
      ).join(', ');

      const prompt = `
        Generate creative and practical recipes using these ingredients: ${ingredientList}
        
        User preferences: ${JSON.stringify(preferences)}
        
        For each recipe, provide:
        1. Recipe name
        2. Brief description
        3. Ingredients needed (from the available list)
        4. Step-by-step instructions
        5. Estimated cooking time
        6. Difficulty level (easy/medium/hard)
        7. Serving size
        8. Any additional ingredients needed (if any)
        
        Return ONLY a valid JSON object with this exact structure:
        {
          "recipes": [
            {
              "name": "Recipe Name",
              "description": "Brief description",
              "ingredients": [
                {
                  "name": "ingredient name",
                  "amount": "1 cup",
                  "available": true
                }
              ],
              "instructions": ["step1", "step2", "step3"],
              "cookingTime": "30 minutes",
              "difficulty": "easy",
              "servings": "4",
              "additionalIngredients": ["salt", "pepper"]
            }
          ],
          "totalRecipes": 3,
          "summary": "Brief summary of generated recipes"
        }
        
        Generate ${preferences.maxRecipes || 3} different recipes.
        IMPORTANT: Return ONLY the JSON object, no other text or markdown formatting.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Clean the response text to extract JSON
      const cleanedText = this.extractJsonFromText(text);
      
      try {
        const recipes = JSON.parse(cleanedText);
        
        // Transform the data to match frontend expectations
        if (recipes.recipes && Array.isArray(recipes.recipes)) {
          recipes.recipes = recipes.recipes.map(recipe => ({
            ...recipe,
            ingredients: recipe.ingredients.map(ing => ({
              name: ing.name || ing,
              amount: ing.amount || 'as needed',
              available: ing.available !== undefined ? ing.available : true
            })),
            servings: recipe.servings ? recipe.servings.toString() : '4'
          }));
        }
        
        return recipes;
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        console.error('Raw response:', text);
        console.error('Cleaned text:', cleanedText);
        
        // If JSON parsing fails, return structured response
        return {
          recipes: this.extractRecipesFromText(text),
          totalRecipes: 1,
          summary: text
        };
      }

    } catch (error) {
      console.error('Error generating recipes:', error);
      throw new Error(`Failed to generate recipes: ${error.message}`);
    }
  }

  /**
   * Get cooking tips for ingredients
   * @param {Array} ingredients - Array of ingredient objects
   * @param {string} recipeType - Type of recipe (general, healthy, quick, etc.)
   * @returns {Array} Cooking tips
   */
  async getCookingTips(ingredients, recipeType = 'general') {
    try {
      const ingredientList = ingredients.map(ing => ing.name).join(', ');

      const prompt = `
        Provide helpful cooking tips and techniques for these ingredients: ${ingredientList}
        
        Recipe type: ${recipeType}
        
        Include tips about:
        1. Storage and preservation
        2. Preparation techniques
        3. Cooking methods
        4. Flavor combinations
        5. Common mistakes to avoid
        
        Return the response as a JSON array of tips:
        {
          "tips": [
            {
              "category": "Storage",
              "tip": "Specific tip text",
              "ingredient": "relevant ingredient"
            }
          ],
          "summary": "Brief summary of tips"
        }
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        const tips = JSON.parse(text);
        return tips;
      } catch (parseError) {
        return {
          tips: [{ category: 'General', tip: text, ingredient: 'all' }],
          summary: 'General cooking tips provided'
        };
      }

    } catch (error) {
      console.error('Error getting cooking tips:', error);
      throw new Error(`Failed to get cooking tips: ${error.message}`);
    }
  }

  /**
   * Get MIME type from file extension
   * @param {string} ext - File extension
   * @returns {string} MIME type
   */
  getMimeType(ext) {
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    return mimeTypes[ext] || 'image/jpeg';
  }

  /**
   * Extract ingredients from text response (fallback method)
   * @param {string} text - Raw text response
   * @returns {Array} Extracted ingredients
   */
  extractIngredientsFromText(text) {
    // Simple extraction logic - can be improved
    const lines = text.split('\n');
    const ingredients = [];
    
    for (const line of lines) {
      if (line.toLowerCase().includes('ingredient') || 
          line.match(/^[-•]\s*\w+/)) {
        const match = line.match(/(?:ingredient|item)[:\s]*([^,\n]+)/i);
        if (match) {
          ingredients.push({
            name: match[1].trim(),
            quantity: 'available',
            condition: 'unknown',
            location: 'not specified'
          });
        }
      }
    }
    
    return ingredients.length > 0 ? ingredients : [{
      name: 'Unknown ingredients detected',
      quantity: 'available',
      condition: 'unknown',
      location: 'image analysis needed'
    }];
  }

  /**
   * Extract recipes from text response (fallback method)
   * @param {string} text - Raw text response
   * @returns {Array} Extracted recipes
   */
  extractRecipesFromText(text) {
    // Simple extraction logic - can be improved
    return [{
      name: 'Generated Recipe',
      description: 'Recipe generated from available ingredients',
      ingredients: [{
        name: 'Available ingredients',
        amount: 'as needed',
        available: true
      }],
      instructions: [text.substring(0, 500) + '...'],
      cookingTime: '30 minutes',
      difficulty: 'medium',
      servings: '4',
      additionalIngredients: []
    }];
  }

  /**
   * Extract JSON from text response that might contain markdown or extra text
   * @param {string} text - Raw text response
   * @returns {string} Extracted JSON string
   */
  extractJsonFromText(text) {
    // Remove markdown code blocks
    let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    
    // Find JSON object boundaries
    const jsonStart = cleaned.indexOf('{');
    const jsonEnd = cleaned.lastIndexOf('}') + 1;
    
    if (jsonStart !== -1 && jsonEnd > jsonStart) {
      cleaned = cleaned.substring(jsonStart, jsonEnd);
    }
    
    // Remove any remaining non-JSON text
    cleaned = cleaned.trim();
    
    return cleaned;
  }
}

module.exports = new GeminiService();

