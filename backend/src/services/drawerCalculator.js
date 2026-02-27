/**
 * Drawer Calculator Service
 * Core calculation logic for drawer spacing and dimensions
 */

const { getMethodById } = require('../models/assemblyMethods');

/**
 * Validate input parameters
 */
function validateInput(config) {
  const errors = [];

  // Check required fields
  if (typeof config.cavityWidth !== 'number' || config.cavityWidth <= 0) {
    errors.push('Cavity width must be a positive number');
  }
  if (typeof config.cavityHeight !== 'number' || config.cavityHeight <= 0) {
    errors.push('Cavity height must be a positive number');
  }
  if (!Number.isInteger(config.numberOfDrawers) || config.numberOfDrawers <= 0) {
    errors.push('Number of drawers must be a positive integer');
  }

  // Check spacing parameters
  if (typeof config.bottomSpacing !== 'number' || config.bottomSpacing < 0) {
    errors.push('Bottom spacing must be a non-negative number');
  }
  if (typeof config.topSpacing !== 'number' || config.topSpacing < 0) {
    errors.push('Top spacing must be a non-negative number');
  }
  if (typeof config.drawerSpacing !== 'number' || config.drawerSpacing < 0) {
    errors.push('Drawer spacing must be a non-negative number');
  }
  if (typeof config.slideSpacing !== 'number' || config.slideSpacing < 0) {
    errors.push('Slide spacing must be a non-negative number');
  }

  // Check material thickness
  if (typeof config.sidePanelThickness !== 'number' || config.sidePanelThickness < 0) {
    errors.push('Side panel thickness must be a non-negative number');
  }

  // Optional: drawer depth
  if (config.drawerDepth !== undefined && (typeof config.drawerDepth !== 'number' || config.drawerDepth <= 0)) {
    errors.push('Drawer depth must be a positive number');
  }

  // Check assembly method exists
  const method = getMethodById(config.assemblyMethod);
  if (!method) {
    errors.push(`Unknown assembly method: ${config.assemblyMethod}`);
  }

  return errors;
}

/**
 * Calculate horizontal dimensions (front and back piece lengths)
 * For butt join: The drawer box consists of front, back, and side pieces.
 * The front and back pieces have length = cavity width - slide spaces - side panel thicknesses
 * (The side panel thicknesses are the end grain visible from the front view)
 */
function calculateHorizontal(config) {
  const { cavityWidth, slideSpacing, sidePanelThickness } = config;

  const leftSlideSpace = slideSpacing;
  const rightSlideSpace = slideSpacing;
  const leftSidePanelThickness = sidePanelThickness;
  const rightSidePanelThickness = sidePanelThickness;

  // This is the length of the front and back pieces of the drawer box
  const frontBackPieceLength = cavityWidth
    - leftSlideSpace
    - rightSlideSpace
    - leftSidePanelThickness
    - rightSidePanelThickness;

  return {
    leftSlideSpace,
    leftSidePanelThickness,
    frontBackPieceLength,
    rightSidePanelThickness,
    rightSlideSpace,
    total: cavityWidth
  };
}

/**
 * Calculate vertical dimensions (drawer heights)
 * Available height distributed equally among drawers
 */
function calculateVertical(config) {
  const { cavityHeight, numberOfDrawers, bottomSpacing, topSpacing, drawerSpacing } = config;

  // Calculate total spacing between drawers
  const totalInterDrawerSpacing = drawerSpacing * (numberOfDrawers - 1);

  // Calculate available height for drawers
  const availableHeight = cavityHeight - bottomSpacing - topSpacing - totalInterDrawerSpacing;

  // Calculate height per drawer (equal distribution)
  const drawerHeight = availableHeight / numberOfDrawers;

  // Build drawer array
  const drawers = [];
  for (let i = 1; i <= numberOfDrawers; i++) {
    drawers.push({
      index: i,
      height: drawerHeight
    });
  }

  // Build spacing array (spacing after each drawer except the last)
  const spacingBetweenDrawers = [];
  for (let i = 0; i < numberOfDrawers - 1; i++) {
    spacingBetweenDrawers.push(drawerSpacing);
  }

  return {
    bottomSpacing,
    drawers,
    spacingBetweenDrawers,
    topSpacing,
    total: cavityHeight,
    totalDrawerHeight: availableHeight
  };
}

/**
 * Validate calculation results for feasibility
 */
function validateResults(horizontal, vertical) {
  const errors = [];
  const warnings = [];

  // Check if front/back piece length is positive
  if (horizontal.frontBackPieceLength <= 0) {
    errors.push('Insufficient cavity width for drawer box front/back pieces. Reduce slide spacing or side panel thickness.');
  } else if (horizontal.frontBackPieceLength < 50) {
    warnings.push('Drawer box front/back piece length is very small (< 50mm). Consider increasing cavity width or reducing material thicknesses.');
  }

  // Check if drawer height is positive
  const drawerHeight = vertical.drawers[0]?.height || 0;
  if (drawerHeight <= 0) {
    errors.push('Insufficient cavity height for drawers. Reduce spacing or number of drawers.');
  } else if (drawerHeight < 50) {
    warnings.push('Drawer height is very small (< 50mm). Consider increasing cavity height or reducing number of drawers.');
  }

  return { errors, warnings };
}

/**
 * Main calculation function
 * Takes configuration and returns complete calculation results
 */
function calculateDrawerDimensions(config) {
  // Validate input
  const inputErrors = validateInput(config);
  if (inputErrors.length > 0) {
    return {
      success: false,
      errors: inputErrors,
      result: null
    };
  }

  // Calculate dimensions
  const horizontalBreakdown = calculateHorizontal(config);
  const verticalBreakdown = calculateVertical(config);

  // Validate results
  const { errors, warnings } = validateResults(horizontalBreakdown, verticalBreakdown);

  const isValid = errors.length === 0;

  // Build result object
  const result = {
    // Drawer box dimensions (the box is made of front, back, and side pieces)
    frontBackPieceLength: horizontalBreakdown.frontBackPieceLength,
    drawerHeight: verticalBreakdown.drawers[0]?.height || 0,
    totalDrawerHeight: verticalBreakdown.totalDrawerHeight,
    ...(config.drawerDepth !== undefined ? { sidePieceLength: config.drawerDepth } : {}),
    horizontalBreakdown,
    verticalBreakdown,
    isValid,
    errors,
    warnings
  };

  return {
    success: isValid,
    errors,
    warnings,
    result
  };
}

module.exports = {
  calculateDrawerDimensions,
  validateInput,
  calculateHorizontal,
  calculateVertical,
  validateResults
};
