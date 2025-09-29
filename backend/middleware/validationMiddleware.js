/**
 * Validation middleware for API requests
 */

/**
 * Validate image upload request
 */
const validateImageUpload = (req, res, next) => {
  // Check if files are present
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      error: 'No files uploaded',
      message: 'Please upload at least one image file'
    });
  }

  // Check file count
  if (req.files.length > 5) {
    return res.status(400).json({
      error: 'Too many files',
      message: 'Maximum 5 images allowed per request'
    });
  }

  // Validate each file
  for (const file of req.files) {
    // Check file size (10MB limit)
    const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return res.status(400).json({
        error: 'File too large',
        message: `File ${file.originalname} exceeds the maximum size limit of ${maxSize / (1024 * 1024)}MB`
      });
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        error: 'Invalid file type',
        message: `File ${file.originalname} is not a supported image format`
      });
    }
  }

  next();
};

/**
 * Validate recipe generation request
 */
const validateRecipeRequest = (req, res, next) => {
  const { ingredients, preferences } = req.body;

  // Check ingredients
  if (!ingredients || !Array.isArray(ingredients)) {
    return res.status(400).json({
      error: 'Invalid ingredients',
      message: 'Ingredients must be provided as an array'
    });
  }

  if (ingredients.length === 0) {
    return res.status(400).json({
      error: 'No ingredients provided',
      message: 'At least one ingredient is required'
    });
  }

  // Validate each ingredient
  for (const ingredient of ingredients) {
    if (!ingredient || typeof ingredient !== 'object') {
      return res.status(400).json({
        error: 'Invalid ingredient format',
        message: 'Each ingredient must be an object'
      });
    }

    if (!ingredient.name || typeof ingredient.name !== 'string' || ingredient.name.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid ingredient name',
        message: 'Each ingredient must have a valid name'
      });
    }
  }

  // Validate preferences if provided
  if (preferences && typeof preferences !== 'object') {
    return res.status(400).json({
      error: 'Invalid preferences',
      message: 'Preferences must be an object'
    });
  }

  next();
};

/**
 * Validate cooking tips request
 */
const validateTipsRequest = (req, res, next) => {
  const { ingredients, recipeType } = req.body;

  // Check ingredients
  if (!ingredients || !Array.isArray(ingredients)) {
    return res.status(400).json({
      error: 'Invalid ingredients',
      message: 'Ingredients must be provided as an array'
    });
  }

  if (ingredients.length === 0) {
    return res.status(400).json({
      error: 'No ingredients provided',
      message: 'At least one ingredient is required'
    });
  }

  // Validate recipe type if provided
  if (recipeType && typeof recipeType !== 'string') {
    return res.status(400).json({
      error: 'Invalid recipe type',
      message: 'Recipe type must be a string'
    });
  }

  next();
};

/**
 * Validate complete workflow request
 */
const validateCompleteRequest = (req, res, next) => {
  const { imagePath, userPrompt, preferences } = req.body;

  // Check image path
  if (!imagePath || typeof imagePath !== 'string') {
    return res.status(400).json({
      error: 'Invalid image path',
      message: 'A valid image path is required'
    });
  }

  // Validate user prompt if provided
  if (userPrompt && typeof userPrompt !== 'string') {
    return res.status(400).json({
      error: 'Invalid user prompt',
      message: 'User prompt must be a string'
    });
  }

  // Validate preferences if provided
  if (preferences && typeof preferences !== 'object') {
    return res.status(400).json({
      error: 'Invalid preferences',
      message: 'Preferences must be an object'
    });
  }

  next();
};

/**
 * Sanitize user input
 */
const sanitizeInput = (req, res, next) => {
  // Sanitize string fields
  const stringFields = ['prompt', 'userPrompt', 'recipeType'];
  
  stringFields.forEach(field => {
    if (req.body[field] && typeof req.body[field] === 'string') {
      req.body[field] = req.body[field].trim().substring(0, 1000); // Limit length
    }
  });

  // Sanitize ingredients
  if (req.body.ingredients && Array.isArray(req.body.ingredients)) {
    req.body.ingredients = req.body.ingredients.map(ingredient => {
      if (ingredient && typeof ingredient === 'object') {
        return {
          ...ingredient,
          name: ingredient.name ? ingredient.name.trim().substring(0, 100) : '',
          quantity: ingredient.quantity ? ingredient.quantity.trim().substring(0, 50) : '',
          condition: ingredient.condition ? ingredient.condition.trim().substring(0, 50) : '',
          category: ingredient.category ? ingredient.category.trim().substring(0, 50) : ''
        };
      }
      return ingredient;
    });
  }

  next();
};

/**
 * Rate limiting for specific endpoints
 */
const createRateLimit = (windowMs, max, message) => {
  const rateLimit = require('express-rate-limit');
  
  return rateLimit({
    windowMs: windowMs,
    max: max,
    message: {
      error: 'Rate limit exceeded',
      message: message
    },
    standardHeaders: true,
    legacyHeaders: false
  });
};

// Specific rate limits
const imageAnalysisLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  10, // 10 requests per window
  'Too many image analysis requests. Please try again later.'
);

const recipeGenerationLimit = createRateLimit(
  5 * 60 * 1000, // 5 minutes
  20, // 20 requests per window
  'Too many recipe generation requests. Please try again later.'
);

module.exports = {
  validateImageUpload,
  validateRecipeRequest,
  validateTipsRequest,
  validateCompleteRequest,
  sanitizeInput,
  imageAnalysisLimit,
  recipeGenerationLimit
};



