/**
 * API Routes for Drawer Calculator
 */

const express = require('express');
const router = express.Router();

const { calculateDrawerDimensions } = require('../services/drawerCalculator');
const { getAllMethods } = require('../models/assemblyMethods');
const { getDefaults } = require('../models/defaults');
const { getAllFaceTypes } = require('../models/faceTypes');

/**
 * POST /api/calculate
 * Calculate drawer dimensions based on provided configuration
 */
router.post('/calculate', (req, res) => {
  try {
    const config = req.body;

    // Perform calculation
    const calculationResult = calculateDrawerDimensions(config);

    // Return result with appropriate status code
    if (calculationResult.success) {
      res.json({
        success: true,
        result: calculationResult.result,
        warnings: calculationResult.warnings
      });
    } else {
      res.status(400).json({
        success: false,
        errors: calculationResult.errors
      });
    }
  } catch (error) {
    console.error('Calculation error:', error);
    res.status(500).json({
      success: false,
      errors: ['Internal server error during calculation']
    });
  }
});

/**
 * GET /api/assembly-methods
 * Get all available assembly methods
 */
router.get('/assembly-methods', (req, res) => {
  try {
    const methods = getAllMethods();
    res.json({
      success: true,
      methods
    });
  } catch (error) {
    console.error('Error fetching assembly methods:', error);
    res.status(500).json({
      success: false,
      errors: ['Internal server error fetching assembly methods']
    });
  }
});

/**
 * GET /api/face-types
 * Get all available face types
 */
router.get('/face-types', (req, res) => {
  try {
    const faceTypes = getAllFaceTypes();
    res.json({
      success: true,
      faceTypes
    });
  } catch (error) {
    console.error('Error fetching face types:', error);
    res.status(500).json({
      success: false,
      errors: ['Internal server error fetching face types']
    });
  }
});

/**
 * GET /api/defaults
 * Get default configuration values
 */
router.get('/defaults', (req, res) => {
  try {
    const defaults = getDefaults();
    res.json({
      success: true,
      defaults
    });
  } catch (error) {
    console.error('Error fetching defaults:', error);
    res.status(500).json({
      success: false,
      errors: ['Internal server error fetching defaults']
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
