# Phase 6 Design: Non-Equal Drawer Heights & Drawer Face Calculations

**Date:** 2026-03-01
**Status:** Approved

---

## Overview

Phase 6 adds two features:

1. **Non-equal drawer heights** — users can specify an explicit height (mm/in) or percentage of available space for any drawer; unspecified drawers share the remainder equally.
2. **Drawer face calculations** — inset face dimensions (width and height) are calculated per drawer and included in the cut list. Face type is a configurable option (default: inset), designed for future extension.

---

## Feature 1: Non-Equal Drawer Heights

### API Changes

**Request** gains an optional `drawerHeights` array (length must equal `numberOfDrawers` if provided). Each entry is either `null` (auto) or `{ value: number, unit: 'mm' | 'pct' }`.

```json
{
  "drawerHeights": [
    { "value": 150, "unit": "mm" },
    null,
    { "value": 30, "unit": "pct" },
    null
  ]
}
```

**Calculation algorithm:**
1. `availableHeight = cavityHeight - bottomSpacing - topSpacing - drawerSpacing × (N - 1)`
2. Resolve specified entries: `pct` → `value / 100 × availableHeight`, `mm` → `value`
3. `remainingHeight = availableHeight - sum(resolvedSpecified)`
4. Each `null` (auto) drawer gets `remainingHeight / autoCount`

**Validation errors:**
- Any resolved drawer height ≤ 0
- Sum of specified heights ≥ availableHeight (no room for auto drawers)

**Result changes:**
- `verticalBreakdown.drawers` already holds `[{ index, height }]` — populated with individual heights.
- Top-level `drawerHeight` summary field is `null` when heights differ (non-breaking for existing consumers).

### Frontend UI

New `DrawerHeights.jsx` collapsible component (same pattern as `SpacingConfig`):
- One row per drawer: label ("Drawer 1", "Drawer 2", …) + number input + mode dropdown (`mm` / `in` / `%`)
- Empty input = auto (null)
- Read-only summary line when results available: "Auto drawers: Xmm each"
- Section header shows blue modified indicator if any drawer has a value set
- `drawerHeightSpecs` array in `App.jsx` state, length kept in sync with `numberOfDrawers`
- Heights converted to mm before API call when display unit is inches

---

## Feature 2: Drawer Face Calculations

### Face Type Model

New `faceTypes.js` model file (parallel to `assemblyMethods.js`):

```javascript
{
  id: 'inset',
  name: 'Inset',
  description: 'Face sits flush within the cabinet opening with a reveal gap on all sides'
}
```

New `GET /api/face-types` endpoint returns available face types.

`GET /api/defaults` updated to include `faceType: 'inset'` and `reveal: 3`.

### API Changes

**Request** gains optional `faceConfig`:

```json
{
  "faceConfig": { "type": "inset", "reveal": 3 }
}
```

Default (when omitted): `{ type: 'inset', reveal: 3 }`.

**Inset face calculation:**
- `faceWidth = cavityWidth - 2 × reveal`
- `faceHeight = drawerHeight` (per drawer; the face covers the drawer box front exactly)

**Result** gains:
```json
{
  "drawerFaces": [
    { "index": 1, "faceWidth": 564, "faceHeight": 187 },
    { "index": 2, "faceWidth": 564, "faceHeight": 187 }
  ]
}
```

**Validation warning** (non-blocking): if `reveal × 2 > drawerSpacing`, faces would visually overlap.

### Frontend UI

New `DrawerFaces.jsx` collapsible component below Drawer Heights:
- "Face type" selector — initially only "Inset" option, ready for future additions
- "Reveal" number input, unit-aware (default 3mm)
- `faceConfig` object in `App.jsx` state: `{ type: 'inset', reveal: 3 }`

**Results & cut list** changes:
- `ResultsDisplay` shows individual drawer heights in the vertical breakdown when they differ
- Cut list gains a "Faces" group: rows like `2× 564 × 187mm` (identical faces are grouped)
- Clipboard copy and JSON export include face data automatically

---

## Testing

### Backend unit tests (additions to `drawerCalculator.test.js`)

**Non-equal heights:**
- All drawers specified in mm
- Mix of mm and % entries
- All drawers auto (existing equal-height behaviour, regression)
- Percentages summing to > 100% → error
- Remaining height ≤ 0 after specs → error
- Single drawer with explicit height

**Face calculations:**
- Inset face width/height for equal drawers
- Inset face width/height for non-equal drawers
- `reveal × 2 > drawerSpacing` → warning present in result
- `reveal = 0` edge case

### Frontend

`npm run build` clean build is the verification gate (consistent with previous phases).

---

## Files Changed

### New files
- `backend/src/models/faceTypes.js`
- `frontend/src/components/DrawerHeights.jsx`
- `frontend/src/components/DrawerFaces.jsx`

### Modified files
- `backend/src/services/drawerCalculator.js` — non-equal height logic, face calculation
- `backend/src/routes/api.js` — new `/api/face-types` endpoint, updated defaults
- `backend/src/models/defaults.js` — add `faceType`, `reveal`
- `backend/tests/drawerCalculator.test.js` — new test cases
- `frontend/src/App.jsx` — new state, conversion logic
- `frontend/src/components/ResultsDisplay.jsx` — per-drawer heights, face cut list
- `frontend/src/services/api.js` — `fetchFaceTypes()`
- `frontend/src/App.css` — styles for new collapsibles
