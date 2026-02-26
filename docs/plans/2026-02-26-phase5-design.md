# Phase 5 Design: Small Wins

**Date:** 2026-02-26
**Status:** Approved

## Scope

Three focused features:

1. **Drawer depth input** — optional field to unlock side piece length in the cut list
2. **Unit toggle** — switch the whole UI between mm and inches
3. **Clipboard copy** — copy the cut list as plain text

Complex features (multiple assembly methods, non-equal drawer heights) deferred to Phase 6.

---

## 1. Drawer Depth Input + Side Piece Length

### Form

- New optional field "Drawer Depth" in `InputForm.jsx`, in the Drawer Configuration section (alongside cavity width/height and number of drawers)
- Defaults to `''` (empty/blank) — leaving it blank is valid
- Label includes unit suffix like the other fields

### Backend (`drawerCalculator.js`)

- `drawerDepth` added as an optional field in the calculation request
- Validation: if provided, must be a positive number
- If present, add `sidePieceLength: drawerDepth` to the result object (butt join: side pieces run the full depth, no material adjustment yet)
- If absent, `sidePieceLength` is omitted from the result

### Frontend

- `drawerDepth` added to `form` state in `App.jsx` (initial value `''`)
- Passed through `calculate(form)` to the API
- Cut list side piece row: shows `fmt(result.sidePieceLength) + " mm"` if present, otherwise `"N/A — depth not entered"`

### Backend tests

- New test: `drawerDepth` provided → `sidePieceLength` equals `drawerDepth` in result
- New test: `drawerDepth` absent → `sidePieceLength` not in result
- New test: `drawerDepth` negative → validation error

---

## 2. Unit Toggle (mm / inches)

### State

- `unit` state (`'mm'` | `'in'`) in `App.jsx`, default `'mm'`
- Conversion constant: `MM_PER_INCH = 25.4`

### UnitToggle Component

`frontend/src/components/UnitToggle.jsx`

Props: `unit`, `onChange`

Renders a segmented control (two buttons: "mm" and "in") in the app header top-right. Active unit has a distinct style.

### Conversion helpers (in `App.jsx` or a `units.js` util)

```js
const MM_PER_INCH = 25.4;
function toMm(value, unit)      { return unit === 'in' ? value * MM_PER_INCH : value; }
function fromMm(mmValue, unit)  { return unit === 'in' ? mmValue / MM_PER_INCH : mmValue; }
function fmtUnit(mmValue, unit) { return unit === 'in' ? (mmValue / MM_PER_INCH).toFixed(2) : mmValue.toFixed(1); }
```

### Toggle behaviour

When `unit` changes:
- All numeric form values are converted: `newValue = fromMm(toMm(oldValue, oldUnit), newUnit)`
- Defaults used for placeholder/reset are also converted
- API always receives mm — form values are converted with `toMm(value, unit)` before the `calculate()` call

### Display

- All mm values rendered through `fmtUnit(mmValue, unit)` — in `ResultsDisplay`, `DrawerDiagram`, cut list
- Input field labels show the current unit: e.g., "Cavity Width (mm)" → "Cavity Width (in)"
- `SpacingConfig` field labels also update
- SVG diagram labels use `fmtUnit`

### Defaults

- `fetchDefaults()` returns mm values; converted with `fromMm` before populating the form

---

## 3. Clipboard Copy

### Location

New "Copy Cut List" button in `ExportBar.jsx` (alongside Print and Download JSON).

### Handler (`App.jsx`)

```js
async function handleCopyCutList() {
  const n = result.verticalBreakdown.drawers.length;
  const sideLength = result.sidePieceLength != null
    ? `${fmtUnit(result.sidePieceLength, unit)} ${unit}`
    : 'N/A — depth not entered';
  const text = [
    'Cut List',
    `Front piece:  ${n} × ${fmtUnit(result.frontBackPieceLength, unit)} ${unit}`,
    `Back piece:   ${n} × ${fmtUnit(result.frontBackPieceLength, unit)} ${unit}`,
    `Side piece:   ${n * 2} × ${sideLength}`,
  ].join('\n');
  await navigator.clipboard.writeText(text);
}
```

### UX

- Button text toggles to "Copied!" for 1.5 seconds, then reverts to "Copy Cut List"
- `copied` state (`boolean`) in `App.jsx`, set true on success, cleared with `setTimeout`
- `onCopyCutList` and `copied` passed to `ExportBar`

---

## File Changes Summary

### Backend

- Modify: `backend/src/services/drawerCalculator.js` — add optional `drawerDepth` → `sidePieceLength`
- Modify: `backend/tests/drawerCalculator.test.js` — add 3 new tests (23 total)

### Frontend — new files

- `frontend/src/components/UnitToggle.jsx` — segmented mm/in control

### Frontend — modified files

- `frontend/src/App.jsx` — `unit` state, conversion helpers, `handleCopyCutList`, `copied` state, toggle handler, pass new props
- `frontend/src/components/InputForm.jsx` — add `drawerDepth` field, accept `unit` prop for label suffixes
- `frontend/src/components/SpacingConfig.jsx` — accept `unit` prop for label suffixes
- `frontend/src/components/ResultsDisplay.jsx` — accept `unit` + `fmtUnit` prop for display, update cut list side piece row
- `frontend/src/components/DrawerDiagram.jsx` — accept `unit` + `fmtUnit` prop for SVG labels
- `frontend/src/components/ExportBar.jsx` — add "Copy Cut List" button with `copied` state feedback
- `frontend/src/App.css` — styles for `UnitToggle`, "Copied!" button feedback

### Deferred to Phase 6

- Multiple assembly methods (rabbet, dado, face frame)
- Non-equal drawer heights
- Save/load configurations
