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

  // Optional: drawerHeights
  if (config.drawerHeights !== undefined) {
    if (!Array.isArray(config.drawerHeights)) {
      errors.push('drawerHeights must be an array');
    } else if (Number.isInteger(config.numberOfDrawers) && config.drawerHeights.length !== config.numberOfDrawers) {
      errors.push('drawerHeights length must match numberOfDrawers');
    } else {
      for (const spec of config.drawerHeights) {
        if (spec !== null) {
          if (typeof spec.value !== 'number' || spec.value <= 0) {
            errors.push('Each drawer height value must be a positive number');
            break;
          }
          if (spec.unit !== 'mm' && spec.unit !== 'pct') {
            errors.push('Each drawer height unit must be "mm" or "pct"');
            break;
          }
        }
      }
    }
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
 * Supports equal distribution or per-drawer height specs (mm or pct of available height)
 */
function calculateVertical(config) {
  const { cavityHeight, numberOfDrawers, bottomSpacing, topSpacing, drawerSpacing, drawerHeights } = config;

  const totalInterDrawerSpacing = drawerSpacing * (numberOfDrawers - 1);
  const availableHeight = cavityHeight - bottomSpacing - topSpacing - totalInterDrawerSpacing;

  const specs = drawerHeights || new Array(numberOfDrawers).fill(null);

  const resolved = specs.map(spec => {
    if (spec === null) return null;
    if (spec.unit === 'pct') return (spec.value / 100) * availableHeight;
    return spec.value;
  });

  const specifiedSum = resolved.reduce((sum, h) => h !== null ? sum + h : sum, 0);
  const autoCount = resolved.filter(h => h === null).length;
  const autoHeight = autoCount > 0 ? (availableHeight - specifiedSum) / autoCount : 0;

  const drawers = resolved.map((h, i) => ({
    index: i + 1,
    height: h !== null ? h : autoHeight,
  }));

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
    totalDrawerHeight: drawers.reduce((sum, d) => sum + d.height, 0),
  };
}

/**
 * Calculate drawer face dimensions for the given face type
 * For inset: faceWidth = cavityWidth - 2*reveal, faceHeight = drawerHeight per drawer
 */
function calculateFaces(config, drawers) {
  const { type, reveal } = config.faceConfig || { type: 'inset', reveal: 3 };
  if (type === 'inset') {
    return drawers.map(d => ({
      index: d.index,
      faceWidth: config.cavityWidth - 2 * reveal,
      faceHeight: d.height,
    }));
  }
  return [];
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

  const minDrawerHeight = Math.min(...vertical.drawers.map(d => d.height));
  if (minDrawerHeight <= 0) {
    errors.push('Insufficient cavity height for drawers. Reduce spacing or number of drawers.');
  } else if (minDrawerHeight < 50) {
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

  // Face calculations
  const faceConfig = config.faceConfig || { type: 'inset', reveal: 3 };
  const drawerFaces = calculateFaces(config, verticalBreakdown.drawers);
  if (faceConfig.reveal * 2 > config.drawerSpacing && config.numberOfDrawers > 1) {
    warnings.push('Reveal is larger than half the drawer spacing — faces may visually overlap.');
  }

  const isValid = errors.length === 0;

  const roundedFirst = Math.round(verticalBreakdown.drawers[0].height * 10) / 10;
  const allSameHeight = verticalBreakdown.drawers.every(
    d => Math.round(d.height * 10) / 10 === roundedFirst
  );

  // Build result object
  const result = {
    frontBackPieceLength: horizontalBreakdown.frontBackPieceLength,
    drawerHeight: allSameHeight ? (verticalBreakdown.drawers[0]?.height || 0) : null,
    totalDrawerHeight: verticalBreakdown.totalDrawerHeight,
    ...(config.drawerDepth !== undefined ? { sidePieceLength: config.drawerDepth } : {}),
    drawerFaces,
    horizontalBreakdown,
    verticalBreakdown,
    isValid,
    errors,
    warnings,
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
  calculateFaces,
  validateResults
};
