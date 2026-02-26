# Phase 5 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add drawer depth input (unlocking side piece length), a mm/in unit toggle, and clipboard copy of the cut list.

**Architecture:** Backend gets an optional `drawerDepth` field that produces `sidePieceLength` in the result. All unit conversion lives in a new `frontend/src/utils/units.js` helper. `App.jsx` owns `unit` state and converts form values to mm before API calls; result values (always mm) are formatted for display by the same helpers. A new `UnitToggle` component sits in the app header. Clipboard copy is handled by `navigator.clipboard.writeText` in `App.jsx`.

**Tech Stack:** Node.js/Jest (backend), React/Vite (frontend), `navigator.clipboard` API.

---

## Context

- Backend: `cd backend && npm run dev` (port 3001). Tests: `cd backend && npm test` (currently 20 tests).
- Frontend: `cd frontend && npm run dev` (port 5173). Build check: `cd frontend && npm run build`.
- No frontend unit test framework — frontend verification is build + visual smoke test.
- All API values are always in **mm**. The frontend converts before sending and for display only.
- `SpacingConfig` receives `defaults` prop (in mm) — after this phase it will receive `displayDefaults` (already converted to display unit).
- `isModified(name)` in SpacingConfig compares `values[name] !== defaults[name]` — this works correctly only when both are in the same unit, which is ensured by passing `displayDefaults`.

---

## Task 1: Backend — Optional drawerDepth + sidePieceLength

**Files:**
- Modify: `backend/src/services/drawerCalculator.js`
- Modify: `backend/tests/drawerCalculator.test.js`

### Step 1: Write 3 failing tests

In `backend/tests/drawerCalculator.test.js`, add a new `describe('drawerDepth')` block inside the top-level `describe('Drawer Calculator Service', ...)`. Add it after the existing `calculateDrawerDimensions (integration)` block:

```js
describe('drawerDepth (optional)', () => {
  const baseConfig = {
    cavityWidth: 600,
    cavityHeight: 800,
    numberOfDrawers: 3,
    bottomSpacing: 50,
    topSpacing: 50,
    drawerSpacing: 20,
    slideSpacing: 12.7,
    sidePanelThickness: 18,
    assemblyMethod: 'butt_join',
  };

  it('should include sidePieceLength when drawerDepth is provided', () => {
    const result = calculateDrawerDimensions({ ...baseConfig, drawerDepth: 400 });
    expect(result.success).toBe(true);
    expect(result.result.sidePieceLength).toBe(400);
  });

  it('should not include sidePieceLength when drawerDepth is absent', () => {
    const result = calculateDrawerDimensions(baseConfig);
    expect(result.success).toBe(true);
    expect(result.result.sidePieceLength).toBeUndefined();
  });

  it('should fail validation when drawerDepth is not a positive number', () => {
    const result = calculateDrawerDimensions({ ...baseConfig, drawerDepth: -10 });
    expect(result.success).toBe(false);
    expect(result.errors[0]).toMatch(/drawer depth/i);
  });
});
```

### Step 2: Run tests — expect 3 failures

```bash
cd backend && npm test
```

Expected: 3 new failures (drawerDepth tests), 20 original tests still pass.

### Step 3: Implement in drawerCalculator.js

**In `validateInput`**, add this block after the `sidePanelThickness` check (before the assembly method check):

```js
  // Optional: drawer depth
  if (config.drawerDepth !== undefined && (typeof config.drawerDepth !== 'number' || config.drawerDepth <= 0)) {
    errors.push('Drawer depth must be a positive number');
  }
```

**In `calculateDrawerDimensions`**, add `sidePieceLength` to the result object after `totalDrawerHeight`:

```js
    frontBackPieceLength: horizontalBreakdown.frontBackPieceLength,
    drawerHeight: verticalBreakdown.drawers[0]?.height || 0,
    totalDrawerHeight: verticalBreakdown.totalDrawerHeight,
    ...(config.drawerDepth !== undefined ? { sidePieceLength: config.drawerDepth } : {}),
    horizontalBreakdown,
```

### Step 4: Run tests — expect all 23 to pass

```bash
cd backend && npm test
```

Expected: `Tests: 23 passed, 23 total`

### Step 5: Commit

```bash
git add backend/src/services/drawerCalculator.js backend/tests/drawerCalculator.test.js
git commit -m "feat: add optional drawerDepth → sidePieceLength to backend"
```

---

## Task 2: Unit Conversion Helpers

**Files:**
- Create: `frontend/src/utils/units.js`

### Step 1: Create the file

```js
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
```

### Step 2: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 3: Commit

```bash
git add frontend/src/utils/units.js
git commit -m "feat: add unit conversion helpers"
```

---

## Task 3: UnitToggle Component

**Files:**
- Create: `frontend/src/components/UnitToggle.jsx`

### Step 1: Create the file

```jsx
export default function UnitToggle({ unit, onChange }) {
  return (
    <div className="unit-toggle" role="group" aria-label="Unit system">
      <button
        type="button"
        className={`unit-btn${unit === 'mm' ? ' unit-btn--active' : ''}`}
        onClick={() => onChange('mm')}
        aria-pressed={unit === 'mm'}
      >
        mm
      </button>
      <button
        type="button"
        className={`unit-btn${unit === 'in' ? ' unit-btn--active' : ''}`}
        onClick={() => onChange('in')}
        aria-pressed={unit === 'in'}
      >
        in
      </button>
    </div>
  );
}
```

### Step 2: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 3: Commit

```bash
git add frontend/src/components/UnitToggle.jsx
git commit -m "feat: add UnitToggle component"
```

---

## Task 4: Update InputForm — drawerDepth field + unit labels

**Files:**
- Modify: `frontend/src/components/InputForm.jsx`

Read the file first. Then make these changes:

### Step 1: Add `unit` to props and update cavity labels

Change the function signature from:
```jsx
export default function InputForm({ values, onChange, onBlur, onSubmit, loading, assemblyMethods = [], fieldErrors = {}, isFormValid = true }) {
```
To:
```jsx
export default function InputForm({ values, onChange, onBlur, onSubmit, loading, assemblyMethods = [], fieldErrors = {}, isFormValid = true, unit = 'mm' }) {
```

Change the cavity labels:
- `Width (mm)` → `` `Width (${unit})` ``
- `Height (mm)` → `` `Height (${unit})` ``

### Step 2: Add Drawer Depth field

After the Assembly Method `{assemblyMethods.length > 0 && ...}` block (before the closing `</div>` of the Drawer Configuration section), add:

```jsx
        <div className="field-row">
          <label htmlFor="drawerDepth">Drawer Depth ({unit})</label>
          <input
            id="drawerDepth"
            name="drawerDepth"
            type="number"
            min="0.1"
            step="0.1"
            value={values.drawerDepth}
            onChange={handleChange}
            onBlur={() => onBlur('drawerDepth')}
            placeholder="optional"
            {...fieldProps('drawerDepth')}
          />
          {fieldErrors.drawerDepth && (
            <span id="drawerDepth-error" className="field-error" role="alert">
              {fieldErrors.drawerDepth}
            </span>
          )}
        </div>
```

### Step 3: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 4: Commit

```bash
git add frontend/src/components/InputForm.jsx
git commit -m "feat: add drawer depth field and unit labels to InputForm"
```

---

## Task 5: Update SpacingConfig — dynamic unit labels

**Files:**
- Modify: `frontend/src/components/SpacingConfig.jsx`

Read the file first. The `FIELDS` array at the top has hardcoded `(mm)` labels.

### Step 1: Make FIELDS unit-aware

Replace the top-level `const FIELDS = [...]` constant with a function:

```js
function getFields(unit) {
  return [
    { name: 'bottomSpacing',      label: `Bottom Spacing (${unit})` },
    { name: 'topSpacing',         label: `Top Spacing (${unit})` },
    { name: 'drawerSpacing',      label: `Spacing Between Drawers (${unit})` },
    { name: 'slideSpacing',       label: `Slide Spacing per Side (${unit})` },
    { name: 'sidePanelThickness', label: `Side Panel Thickness (${unit})` },
  ];
}
```

### Step 2: Add `unit` prop and wire it

Change the function signature:
```jsx
export default function SpacingConfig({ values, defaults, onChange, onReset, open, onToggle, unit = 'mm' }) {
```

In the JSX, replace `{FIELDS.map(...)` with `{getFields(unit).map(...`:
```jsx
          {getFields(unit).map(({ name, label }) => {
```

### Step 3: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 4: Commit

```bash
git add frontend/src/components/SpacingConfig.jsx
git commit -m "feat: dynamic unit labels in SpacingConfig"
```

---

## Task 6: Update ResultsDisplay — unit-aware display + cut list side piece

**Files:**
- Modify: `frontend/src/components/ResultsDisplay.jsx`

Read the file first.

### Step 1: Replace local fmt with imported fmtUnit

At the top of the file, remove the existing `function fmt(n) { ... }` and add:

```js
import { fmtUnit } from '../utils/units';
```

### Step 2: Add `unit` prop

Change the function signature:
```jsx
export default function ResultsDisplay({ result, warnings, errors, unit = 'mm' }) {
```

### Step 3: Replace all `fmt(...)` calls with `fmtUnit(..., unit)`

Do a find-and-replace: every occurrence of `fmt(` → `fmtUnit(` and ensure the second argument `unit` is appended. For example:
- `fmt(frontBackPieceLength)` → `fmtUnit(frontBackPieceLength, unit)`
- `fmt(drawerHeight)` → `fmtUnit(drawerHeight, unit)`
- `fmt(horizontalBreakdown.leftSlideSpace)` → `fmtUnit(horizontalBreakdown.leftSlideSpace, unit)`
- etc. (all values in the breakdown tables and summary cards)

Also update the "mm" unit labels in the JSX to use dynamic unit:
- `{fmtUnit(frontBackPieceLength, unit)} mm` → `` {fmtUnit(frontBackPieceLength, unit)} {unit} ``
- All other `mm` suffixes → `{unit}`

### Step 4: Update cut list side piece row

Find the side piece row in the cut list:
```jsx
              <td className="na-cell">N/A — depth not entered</td>
```

Replace it with:
```jsx
              <td className={result.sidePieceLength != null ? undefined : 'na-cell'}>
                {result.sidePieceLength != null
                  ? `${fmtUnit(result.sidePieceLength, unit)} ${unit}`
                  : 'N/A — depth not entered'}
              </td>
```

### Step 5: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 6: Commit

```bash
git add frontend/src/components/ResultsDisplay.jsx
git commit -m "feat: unit-aware display and side piece length in ResultsDisplay"
```

---

## Task 7: Update DrawerDiagram — unit-aware SVG labels

**Files:**
- Modify: `frontend/src/components/DrawerDiagram.jsx`

Read the file first.

### Step 1: Replace local fmt with imported fmtUnit

Remove the existing `function fmt(n) { ... }` at the top of the file and add:

```js
import { fmtUnit } from '../utils/units';
```

### Step 2: Add `unit` prop

Change the function signature:
```jsx
export default function DrawerDiagram({ result, unit = 'mm' }) {
```

### Step 3: Replace all `fmt(...)` calls with `fmtUnit(..., unit)`

Every `fmt(` in the zone-building code becomes `fmtUnit(` with `unit` as the second argument. Examples:
- `fmt(verticalBreakdown.topSpacing)` → `fmtUnit(verticalBreakdown.topSpacing, unit)`
- `fmt(d.height)` → `fmtUnit(d.height, unit)`
- `fmt(hb.leftSlideSpace)` → `fmtUnit(hb.leftSlideSpace, unit)`
- etc.

Also update all `mm` suffixes in `line2` strings:
- `` `${fmtUnit(verticalBreakdown.topSpacing, unit)} mm` `` → `` `${fmtUnit(verticalBreakdown.topSpacing, unit)} ${unit}` ``
- Do this for every `line2` field in both `vZones` and `hZones`.

### Step 4: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 5: Commit

```bash
git add frontend/src/components/DrawerDiagram.jsx
git commit -m "feat: unit-aware SVG labels in DrawerDiagram"
```

---

## Task 8: Update ExportBar — Copy Cut List button

**Files:**
- Modify: `frontend/src/components/ExportBar.jsx`

Read the file first.

### Step 1: Add onCopyCutList and copied props

Replace the entire file content with:

```jsx
export default function ExportBar({ onDownloadJSON, onCopyCutList, copied = false }) {
  return (
    <div className="export-bar">
      <span className="export-bar-label">Export</span>
      <button className="export-btn" onClick={() => window.print()}>
        Print
      </button>
      <button className="export-btn" onClick={onDownloadJSON}>
        Download JSON
      </button>
      <button className="export-btn" onClick={onCopyCutList}>
        {copied ? 'Copied!' : 'Copy Cut List'}
      </button>
    </div>
  );
}
```

### Step 2: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 3: Commit

```bash
git add frontend/src/components/ExportBar.jsx
git commit -m "feat: add Copy Cut List button to ExportBar"
```

---

## Task 9: Wire App.jsx — unit state, drawerDepth, clipboard copy

**Files:**
- Modify: `frontend/src/App.jsx`

Read the file first. This task wires everything together. Make each change carefully.

### Step 1: Add imports

After the existing component imports, add:
```jsx
import UnitToggle from './components/UnitToggle';
import { toMm, fromMm, fmtUnit, NUMERIC_FORM_KEYS } from './utils/units';
```

### Step 2: Add drawerDepth to EMPTY_DEFAULTS and buildInitialForm

In `EMPTY_DEFAULTS`, the object does not need `drawerDepth` (it's not a server default). But `buildInitialForm` must include it:

```js
function buildInitialForm(defaults) {
  return {
    cavityWidth: '',
    cavityHeight: '',
    numberOfDrawers: '',
    drawerDepth: '',       // ← add this line
    ...defaults,
  };
}
```

### Step 3: Add unit state

After the existing `useState` declarations, add:
```js
  const [unit, setUnit] = useState('mm');
  const [copied, setCopied] = useState(false);
```

### Step 4: Add drawerDepth validation

In the `validate(form)` function, add after the `numberOfDrawers` check:
```js
  if (form.drawerDepth !== '' && (isNaN(Number(form.drawerDepth)) || Number(form.drawerDepth) <= 0)) {
    errors.drawerDepth = 'Must be a positive number';
  }
```

### Step 5: Add displayDefaults computed value

After the `fieldErrors` / `isFormValid` lines, add:
```js
  // Defaults converted to display unit for SpacingConfig comparison
  const displayDefaults = Object.fromEntries(
    Object.entries(defaults).map(([k, v]) =>
      typeof v === 'number' ? [k, parseFloat(fromMm(v, unit).toFixed(4))] : [k, v]
    )
  );
```

### Step 6: Add handleUnitChange

After `handleReset`, add:
```js
  function handleUnitChange(newUnit) {
    if (newUnit === unit) return;
    setForm(f => {
      const converted = { ...f };
      for (const key of NUMERIC_FORM_KEYS) {
        if (f[key] !== '' && f[key] !== null && !isNaN(Number(f[key]))) {
          const mmVal = toMm(Number(f[key]), unit);
          converted[key] = parseFloat(fromMm(mmVal, newUnit).toFixed(newUnit === 'in' ? 4 : 2));
        }
      }
      return converted;
    });
    setUnit(newUnit);
  }
```

### Step 7: Update handleReset to convert defaults to display unit

Replace the existing `handleReset`:
```js
  function handleReset() {
    setForm(f => ({ ...f, ...displayDefaults }));
  }
```

### Step 8: Update runCalculation to convert form values to mm

In the `runCalculation` callback, replace `const data = await calculate(form);` with:
```js
      const mmForm = { ...form };
      for (const key of NUMERIC_FORM_KEYS) {
        if (form[key] !== '' && !isNaN(Number(form[key]))) {
          mmForm[key] = toMm(Number(form[key]), unit);
        }
      }
      // drawerDepth is optional — omit if empty
      if (form.drawerDepth === '') delete mmForm.drawerDepth;
      const data = await calculate(mmForm);
```

Also update the `useCallback` dependency array to include `unit`:
```js
  }, [form, unit]);
```

### Step 9: Add handleCopyCutList

After `handleDownloadJSON`, add:
```js
  async function handleCopyCutList() {
    if (!result) return;
    const n = result.verticalBreakdown.drawers.length;
    const sideLength = result.sidePieceLength != null
      ? `${fmtUnit(result.sidePieceLength, unit)} ${unit}`
      : 'N/A — depth not entered';
    const text = [
      'Cut List',
      `Front piece:  ${n} \u00d7 ${fmtUnit(result.frontBackPieceLength, unit)} ${unit}`,
      `Back piece:   ${n} \u00d7 ${fmtUnit(result.frontBackPieceLength, unit)} ${unit}`,
      `Side piece:   ${n * 2} \u00d7 ${sideLength}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
```

### Step 10: Update JSX — header, component props

**Header:** Replace the existing `<header className="app-header">` block with:
```jsx
      <header className="app-header">
        <div />
        <div className="app-header-text">
          <h1>Drawer Calculator</h1>
          <p>Calculate drawer box dimensions for cabinet construction</p>
        </div>
        <UnitToggle unit={unit} onChange={handleUnitChange} />
      </header>
```

**InputForm:** Add `unit={unit}` prop.

**SpacingConfig:** Change `defaults={defaults}` to `defaults={displayDefaults}` and add `unit={unit}` prop.

**ResultsDisplay:** Add `unit={unit}` prop.

**DrawerDiagram:** Add `unit={unit}` prop.

**ExportBar:** Add `onCopyCutList={handleCopyCutList}` and `copied={copied}` props.

### Step 11: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 12: Commit

```bash
git add frontend/src/App.jsx
git commit -m "feat: wire unit toggle, drawer depth, and clipboard copy in App"
```

---

## Task 10: CSS Styles

**Files:**
- Modify: `frontend/src/App.css`

### Step 1: Update app-header for 3-column layout

Find the existing `.app-header` rule:
```css
.app-header {
  text-align: center;
  margin-bottom: 2rem;
}
```

Replace it with:
```css
.app-header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  margin-bottom: 2rem;
}

.app-header-text {
  text-align: center;
}

.app-header h1 {
  font-size: 2rem;
  color: #1a1a2e;
}

.app-header p {
  color: #555;
  margin: 0;
}
```

(The old `.app-header h1` and `.app-header p` rules can be removed since they're now on `.app-header-text`'s children — or left as-is since they still apply.)

### Step 2: Add UnitToggle styles

Append at the end of `App.css`:

```css
/* ── Unit toggle ──────────────────────────────────────── */

.unit-toggle {
  display: flex;
  justify-content: flex-end;
  gap: 0;
}

.unit-btn {
  padding: 0.3rem 0.7rem;
  border: 1px solid #bcc3d0;
  background: #fafbfc;
  color: #555;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.unit-btn:first-child {
  border-radius: 6px 0 0 6px;
}

.unit-btn:last-child {
  border-radius: 0 6px 6px 0;
  border-left: none;
}

.unit-btn--active {
  background: #4a6fa5;
  color: #fff;
  border-color: #4a6fa5;
}

.unit-btn--active + .unit-btn {
  border-left: 1px solid #4a6fa5;
}
```

### Step 3: Verify build

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 4: Commit

```bash
git add frontend/src/App.css
git commit -m "feat: add UnitToggle styles and 3-column header layout"
```

---

## Task 11: Smoke Test

### Step 1: Start both servers

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open `http://localhost:5173`.

### Step 2: Verify mm mode (default)

1. Enter: cavity width = 600, cavity height = 800, number of drawers = 3, drawer depth = 400
2. After auto-calc:
   - Summary cards show values with "mm" suffix
   - Diagram labels say "mm"
   - Cut list: 3 front pieces × 537.6 mm, 6 side pieces × 400.0 mm
   - Export bar has "Copy Cut List" button
3. Click "Copy Cut List" → button briefly says "Copied!"
4. Paste into a text editor — should show the formatted cut list

### Step 3: Verify unit toggle

1. Click "in" toggle → all form values convert to inches (600 mm → ~23.62 in, etc.)
2. Results and diagram update with inch labels
3. Click "mm" → values convert back (should round-trip reasonably)
4. Open Advanced Options — spacing labels say "(in)" and values are in inches

### Step 4: Verify drawer depth is optional

1. Clear the drawer depth field → auto-recalculates fine
2. Cut list side piece row shows "N/A — depth not entered"
3. Enter depth again → side piece length reappears

### Step 5: Run backend tests

```bash
cd backend && npm test
```

Expected: 23 tests, all passing.

---

## Task 12: Update Docs

**Files:**
- Modify: `PROJECT_PLAN.md`
- Modify: `CLAUDE.md`

### Step 1: Mark Phase 5 complete in PROJECT_PLAN.md

Update `## 🎯 Current Status & Next Steps`:
- Change `Phase 4 Complete ✅ → Moving to Phase 5 📋` to `Phase 5 Complete ✅ → Moving to Phase 6 📋`
- Add to What's Done: `- ✅ Unit toggle (mm/in), drawer depth input, side piece length, clipboard copy (Phase 5)`
- Update To Resume Development to reference Phase 6

Find the Phase 5 section in PROJECT_PLAN.md. It currently says:
```markdown
### Phase 5: Future Enhancements (Post-MVP)
Ideas for future development:
- Support for different assembly methods (rabbet joint, dado joint)
- Non-equal drawer heights (custom ratios)
...
```

Replace with:
```markdown
### Phase 5: Small Wins ✅ COMPLETED

What was implemented:
1. ✅ **Unit toggle** — mm/in segmented control in header; all values convert on toggle; API always receives mm
2. ✅ **Drawer depth input** — optional field in Drawer Configuration; backend returns `sidePieceLength`
3. ✅ **Clipboard copy** — "Copy Cut List" button in ExportBar copies formatted text via `navigator.clipboard`

**Design doc:** `docs/plans/2026-02-26-phase5-design.md`
**Implementation plan:** `docs/plans/2026-02-26-phase5-implementation.md`

---

### Phase 6: Future Enhancements (Post-MVP)
Ideas for future development:
- Support for different assembly methods (rabbet joint, dado joint)
- Non-equal drawer heights (custom ratios)
- Drawer face calculations
- Save/load configurations (localStorage or database)
```

### Step 2: Update CLAUDE.md

- Change phase header to `Phase 5 Complete ✅ → Phase 6 Next 📋`
- Add to Completed list: `- Unit toggle, drawer depth, clipboard copy (Phase 5)`
- Update To Resume Development to reference Phase 6
- Update Phase 5 Next Steps section to Phase 6

### Step 3: Commit

```bash
git add PROJECT_PLAN.md CLAUDE.md
git commit -m "docs: mark Phase 5 complete"
```
