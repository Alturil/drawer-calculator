/**
 * Face type definitions
 * Each type describes how the drawer face is positioned relative to the cabinet opening
 */

const faceTypes = {
  inset: {
    id: 'inset',
    name: 'Inset',
    description: 'Face sits flush within the cabinet opening with a reveal gap on all sides',
  },
};

/** Get all available face types */
function getAllFaceTypes() {
  return Object.values(faceTypes);
}

/** Get a specific face type by ID */
function getFaceTypeById(id) {
  return faceTypes[id] || null;
}

module.exports = {
  faceTypes,
  getAllFaceTypes,
  getFaceTypeById
};
