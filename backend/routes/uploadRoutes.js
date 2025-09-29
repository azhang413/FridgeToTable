const express = require('express');
const { upload, processImage, cleanupFiles } = require('../middleware/uploadMiddleware');
const geminiService = require('../services/geminiService');
const fs = require('fs');
const path = require('path');

const router = express.Router();

/**
 * POST /api/upload/analyze
 * Upload and analyze fridge images
 */
router.post('/analyze', upload.array('images', 5), processImage, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: 'No images provided',
        message: 'Please upload at least one image'
      });
    }

    const userPrompt = req.body.prompt || '';
    const analysisResults = [];

    // Analyze each uploaded image
    for (const file of req.processedFiles) {
      try {
        const analysis = await geminiService.analyzeFridgeImage(file.processedPath, userPrompt);
        analysisResults.push({
          filename: file.filename,
          analysis: analysis
        });
      } catch (error) {
        console.error(`Error analyzing ${file.filename}:`, error);
        analysisResults.push({
          filename: file.filename,
          error: error.message
        });
      }
    }

    // Combine all ingredients from all images
    const allIngredients = [];
    analysisResults.forEach(result => {
      if (result.analysis && result.analysis.ingredients) {
        allIngredients.push(...result.analysis.ingredients);
      }
    });

    // Remove duplicates based on ingredient name
    const uniqueIngredients = allIngredients.filter((ingredient, index, self) =>
      index === self.findIndex(i => i.name.toLowerCase() === ingredient.name.toLowerCase())
    );

    res.json({
      success: true,
      message: 'Images analyzed successfully',
      data: {
        images: analysisResults,
        combinedIngredients: uniqueIngredients,
        totalImages: req.files.length
      }
    });

  } catch (error) {
    console.error('Upload analysis error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message
    });
  }
}, cleanupFiles);

/**
 * POST /api/upload/single
 * Upload a single image for quick analysis
 */
router.post('/single', upload.single('image'), processImage, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No image provided',
        message: 'Please upload an image file'
      });
    }

    const userPrompt = req.body.prompt || '';
    const analysis = await geminiService.analyzeFridgeImage(req.file.processedPath, userPrompt);

    res.json({
      success: true,
      message: 'Image analyzed successfully',
      data: {
        filename: req.file.filename,
        analysis: analysis
      }
    });

  } catch (error) {
    console.error('Single image analysis error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message
    });
  }
}, cleanupFiles);

/**
 * GET /api/upload/images/:filename
 * Serve uploaded images
 */
router.get('/images/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '../uploads', filename);

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      error: 'Image not found',
      message: 'The requested image does not exist'
    });
  }

  // Set appropriate headers
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
  
  // Send file
  res.sendFile(filePath);
});

/**
 * DELETE /api/upload/images/:filename
 * Delete uploaded image
 */
router.delete('/images/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '../uploads', filename);

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      error: 'Image not found',
      message: 'The requested image does not exist'
    });
  }

  // Delete file
  fs.unlink(filePath, (err) => {
    if (err) {
      console.error('Error deleting file:', err);
      return res.status(500).json({
        error: 'Delete failed',
        message: 'Could not delete the image file'
      });
    }

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  });
});

/**
 * GET /api/upload/status
 * Get upload service status
 */
router.get('/status', (req, res) => {
  const uploadDir = path.join(__dirname, '../uploads');
  const stats = {
    uploadDirectory: uploadDir,
    directoryExists: fs.existsSync(uploadDir),
    maxFileSize: process.env.MAX_FILE_SIZE || '10MB',
    allowedTypes: ['jpeg', 'jpg', 'png', 'gif', 'webp'],
    maxFiles: 5
  };

  res.json({
    success: true,
    data: stats
  });
});

module.exports = router;



