export const MM_PER_INCH = 25.4;

/** Convert a display-unit value to mm */
export function toMm(value, unit) {
  return unit === 'in' ? value * MM_PER_INCH : value;
}

/** Convert an mm value to the display unit */
export function fromMm(mmValue, unit) {
  return unit === 'in' ? mmValue / MM_PER_INCH : mmValue;
}

/** Format an mm value for display in the given unit */
export function fmtUnit(mmValue, unit) {
  if (typeof mmValue !== 'number') return String(mmValue);
  return unit === 'in'
    ? (mmValue / MM_PER_INCH).toFixed(2)
    : mmValue.toFixed(1);
}

/** The numeric keys in the form that hold mm-based values */
export const NUMERIC_FORM_KEYS = [
  'cavityWidth', 'cavityHeight',
  'bottomSpacing', 'topSpacing', 'drawerSpacing',
  'slideSpacing', 'sidePanelThickness',
  'drawerDepth',
];
