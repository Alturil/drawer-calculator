/**
 * Assembly method definitions
 * Each method describes how the cabinet components are arranged
 */

const assemblyMethods = {
  butt_join: {
    id: 'butt_join',
    name: 'Butt Join',
    description: 'Side panels with end grain visible from front. Components from left to right: left slide, left side panel (end grain), drawer box (made of front, back, and side pieces), right side panel (end grain), right slide.',

    // Horizontal components that consume cavity width
    horizontalComponents: [
      { type: 'slide', side: 'left', description: 'Left slide space' },
      { type: 'sidePanel', side: 'left', description: 'Left side panel thickness' },
      { type: 'drawerBox', description: 'Drawer box (front and back pieces span this width)' },
      { type: 'sidePanel', side: 'right', description: 'Right side panel thickness' },
      { type: 'slide', side: 'right', description: 'Right slide space' }
    ],

    // Default parameters for this method
    defaults: {
      sidePanelThickness: 18, // mm
      slideSpacing: 12.7      // mm per side
    }
  }
};

/**
 * Get all available assembly methods
 */
function getAllMethods() {
  return Object.values(assemblyMethods);
}

/**
 * Get a specific assembly method by ID
 */
function getMethodById(id) {
  return assemblyMethods[id] || null;
}

/**
 * Get default parameters for an assembly method
 */
function getMethodDefaults(id) {
  const method = getMethodById(id);
  return method ? method.defaults : {};
}

module.exports = {
  assemblyMethods,
  getAllMethods,
  getMethodById,
  getMethodDefaults
};
