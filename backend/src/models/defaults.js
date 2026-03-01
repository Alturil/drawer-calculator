/**
 * Default configuration values for the drawer calculator
 */

const defaults = {
  // Spacing parameters (mm)
  bottomSpacing: 50,
  topSpacing: 50,
  drawerSpacing: 20,
  slideSpacing: 12.7,

  // Material thickness (mm)
  sidePanelThickness: 18,

  // Default assembly method
  assemblyMethod: 'butt_join',
  faceType: 'inset',
  reveal: 3,
};

/**
 * Get all default values
 */
function getDefaults() {
  return { ...defaults };
}

/**
 * Get a specific default value
 */
function getDefault(key) {
  return defaults[key];
}

module.exports = {
  defaults,
  getDefaults,
  getDefault
};
