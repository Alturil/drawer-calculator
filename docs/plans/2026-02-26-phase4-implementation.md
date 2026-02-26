# Phase 4 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a live SVG diagram, cut list, and export features (print + JSON download) to the drawer calculator frontend.

**Architecture:** Two new React components (`DrawerDiagram`, `ExportBar`) placed below the existing form/results grid in App.jsx. Cut list added as a new section inside `ResultsDisplay`. Proportional SVG rendering with clamped minimums. CSS `@media print` for print layout. Blob API for JSON download.

**Tech Stack:** React (JSX), inline SVG, Blob API, `window.print()`, CSS grid/flexbox.

---

## Context

- Frontend: `cd frontend && npm run dev` on port 5173
- Backend: `cd backend && npm run dev` on port 3001 (must be running for smoke tests)
- Build verify: `cd frontend && npm run build` (must produce no errors)
- No frontend unit test framework — verification is build + visual smoke test
- App layout: `.app-main` is a 2-column CSS grid; new full-width sections use `grid-column: 1 / -1`
- `result` object shape (from API): `{ frontBackPieceLength, drawerHeight, horizontalBreakdown, verticalBreakdown }`
  - `verticalBreakdown.drawers` = `[{ index: 1, height }, { index: 2, height }, ...]` (index 1 = bottom drawer)
  - `verticalBreakdown.spacingBetweenDrawers` = array of gap values between consecutive drawers
  - `horizontalBreakdown` = `{ leftSlideSpace, leftSidePanelThickness, frontBackPieceLength, rightSidePanelThickness, rightSlideSpace, total }`

---

## Task 1: DrawerDiagram Component

**Files:**
- Create: `frontend/src/components/DrawerDiagram.jsx`

### Step 1: Create the file with both SVG diagrams

Create `frontend/src/components/DrawerDiagram.jsx` with the following complete content:

```jsx
// Dimensions
const VERT_W = 260;   // SVG canvas width (rect + label area)
const VERT_H = 300;   // SVG canvas height
const VERT_RECT_W = 100; // width of the drawn rectangle
const VERT_PAD = 8;   // top/bottom padding inside SVG

const HORIZ_W = 320;  // SVG canvas width
const HORIZ_H = 110;  // SVG canvas height (rect + label area below)
const HORIZ_RECT_Y = 10;
const HORIZ_RECT_H = 60;
const HORIZ_PAD = 8;  // left/right padding inside SVG

const MIN_PX = 16; // minimum pixel size for any zone

const ZONE_COLORS = {
  spacing: '#f0f2f6',
  gap:     '#e8eaf0',
  drawer:  '#d6e4f7',
  slide:   '#f0f2f6',
  panel:   '#e8eaf0',
  drawerBox: '#d6e4f7',
};

function fmt(n) {
  return typeof n === 'number' ? n.toFixed(1) : String(n);
}

/**
 * Scale an array of mm values into pixel sizes that fill availPx,
 * with each zone having at least MIN_PX pixels.
 */
function scaleZones(mmValues, availPx) {
  const totalMm = mmValues.reduce((a, b) => a + b, 0);
  const clamped = mmValues.map(v => Math.max((v / totalMm) * availPx, MIN_PX));
  const totalPx = clamped.reduce((a, b) => a + b, 0);
  const scale = totalPx > availPx ? availPx / totalPx : 1;
  return clamped.map(px => px * scale);
}

export default function DrawerDiagram({ result }) {
  if (!result) return null;

  const { verticalBreakdown, horizontalBreakdown } = result;

  // ── Vertical zones (top → bottom in visual) ─────────────────────────────
  const vZones = [];
  vZones.push({
    type: 'spacing',
    line1: 'Top spacing',
    line2: `${fmt(verticalBreakdown.topSpacing)} mm`,
    mm: verticalBreakdown.topSpacing,
  });
  for (let i = verticalBreakdown.drawers.length - 1; i >= 0; i--) {
    const d = verticalBreakdown.drawers[i];
    vZones.push({
      type: 'drawer',
      line1: `Drawer ${d.index}`,
      line2: `${fmt(d.height)} mm`,
      mm: d.height,
    });
    if (i > 0) {
      const gap = verticalBreakdown.spacingBetweenDrawers[i - 1];
      vZones.push({
        type: 'gap',
        line1: 'Gap',
        line2: `${fmt(gap)} mm`,
        mm: gap,
      });
    }
  }
  vZones.push({
    type: 'spacing',
    line1: 'Bottom spacing',
    line2: `${fmt(verticalBreakdown.bottomSpacing)} mm`,
    mm: verticalBreakdown.bottomSpacing,
  });

  const vAvail = VERT_H - VERT_PAD * 2;
  const vHeights = scaleZones(vZones.map(z => z.mm), vAvail);

  // Build rects with y positions
  let yOff = VERT_PAD;
  const vRects = vZones.map((zone, i) => {
    const h = vHeights[i];
    const y = yOff;
    yOff += h;
    return { ...zone, y, h };
  });

  // ── Horizontal zones (left → right in visual) ────────────────────────────
  const hb = horizontalBreakdown;
  const hZones = [
    { type: 'slide',     line1: 'Slide',      line2: `${fmt(hb.leftSlideSpace)} mm`,         mm: hb.leftSlideSpace },
    { type: 'panel',     line1: 'Panel',       line2: `${fmt(hb.leftSidePanelThickness)} mm`, mm: hb.leftSidePanelThickness },
    { type: 'drawerBox', line1: 'Drawer box',  line2: `${fmt(hb.frontBackPieceLength)} mm`,   mm: hb.frontBackPieceLength },
    { type: 'panel',     line1: 'Panel',       line2: `${fmt(hb.rightSidePanelThickness)} mm`,mm: hb.rightSidePanelThickness },
    { type: 'slide',     line1: 'Slide',       line2: `${fmt(hb.rightSlideSpace)} mm`,        mm: hb.rightSlideSpace },
  ];

  const hAvail = HORIZ_W - HORIZ_PAD * 2;
  const hWidths = scaleZones(hZones.map(z => z.mm), hAvail);

  let xOff = HORIZ_PAD;
  const hRects = hZones.map((zone, i) => {
    const w = hWidths[i];
    const x = xOff;
    xOff += w;
    return { ...zone, x, w };
  });

  return (
    <section className="diagram-section">
      <h2 className="diagram-heading">Layout Diagram</h2>
      <div className="diagram-views">

        {/* Vertical cross-section */}
        <div className="diagram-view">
          <h3 className="diagram-view-title">Vertical Cross-Section</h3>
          <svg
            viewBox={`0 0 ${VERT_W} ${VERT_H}`}
            width={VERT_W}
            height={VERT_H}
            aria-label="Vertical cross-section of drawer layout"
            role="img"
          >
            {vRects.map((zone, i) => (
              <g key={i}>
                <rect
                  x={0}
                  y={zone.y}
                  width={VERT_RECT_W}
                  height={zone.h}
                  fill={ZONE_COLORS[zone.type]}
                  stroke="#bcc3d0"
                  strokeWidth="1"
                />
                {/* Witness line from rect edge to label */}
                <line
                  x1={VERT_RECT_W}
                  y1={zone.y + zone.h / 2}
                  x2={VERT_RECT_W + 10}
                  y2={zone.y + zone.h / 2}
                  stroke="#aaa"
                  strokeWidth="1"
                />
                <text
                  x={VERT_RECT_W + 14}
                  y={zone.y + zone.h / 2 - 5}
                  fontSize="10"
                  fill="#555"
                >
                  {zone.line1}
                </text>
                <text
                  x={VERT_RECT_W + 14}
                  y={zone.y + zone.h / 2 + 7}
                  fontSize="10"
                  fill="#333"
                  fontWeight="500"
                >
                  {zone.line2}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Horizontal cross-section */}
        <div className="diagram-view">
          <h3 className="diagram-view-title">Horizontal Cross-Section</h3>
          <svg
            viewBox={`0 0 ${HORIZ_W} ${HORIZ_H}`}
            width={HORIZ_W}
            height={HORIZ_H}
            aria-label="Horizontal cross-section of drawer layout"
            role="img"
          >
            {hRects.map((zone, i) => (
              <g key={i}>
                <rect
                  x={zone.x}
                  y={HORIZ_RECT_Y}
                  width={zone.w}
                  height={HORIZ_RECT_H}
                  fill={ZONE_COLORS[zone.type]}
                  stroke="#bcc3d0"
                  strokeWidth="1"
                />
                <text
                  x={zone.x + zone.w / 2}
                  y={HORIZ_RECT_Y + HORIZ_RECT_H + 14}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#555"
                >
                  {zone.line1}
                </text>
                <text
                  x={zone.x + zone.w / 2}
                  y={HORIZ_RECT_Y + HORIZ_RECT_H + 26}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#333"
                  fontWeight="500"
                >
                  {zone.line2}
                </text>
              </g>
            ))}
          </svg>
        </div>

      </div>
    </section>
  );
}
```

### Step 2: Verify build passes

```bash
cd frontend && npm run build
```

Expected: No errors, build completes successfully.

### Step 3: Commit

```bash
git add frontend/src/components/DrawerDiagram.jsx
git commit -m "feat: add DrawerDiagram component with vertical and horizontal SVG cross-sections"
```

---

## Task 2: Cut List in ResultsDisplay

**Files:**
- Modify: `frontend/src/components/ResultsDisplay.jsx`

### Step 1: Add cut list section at the bottom of ResultsDisplay

Add this block inside the returned JSX, after the last `.breakdown` div and before the closing `</div>`:

```jsx
      <div className="breakdown cut-list">
        <h3>Cut List</h3>
        <table>
          <thead>
            <tr>
              <th>Piece</th>
              <th>Qty</th>
              <th>Length</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Front piece</td>
              <td>{verticalBreakdown.drawers.length}</td>
              <td>{fmt(frontBackPieceLength)} mm</td>
            </tr>
            <tr>
              <td>Back piece</td>
              <td>{verticalBreakdown.drawers.length}</td>
              <td>{fmt(frontBackPieceLength)} mm</td>
            </tr>
            <tr>
              <td>Side piece</td>
              <td>{verticalBreakdown.drawers.length * 2}</td>
              <td className="na-cell">N/A — depth not entered</td>
            </tr>
          </tbody>
        </table>
      </div>
```

### Step 2: Verify build passes

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 3: Commit

```bash
git add frontend/src/components/ResultsDisplay.jsx
git commit -m "feat: add cut list section to ResultsDisplay"
```

---

## Task 3: ExportBar Component

**Files:**
- Create: `frontend/src/components/ExportBar.jsx`

### Step 1: Create the file

```jsx
export default function ExportBar({ onDownloadJSON }) {
  return (
    <div className="export-bar">
      <span className="export-bar-label">Export</span>
      <button className="export-btn" onClick={() => window.print()}>
        Print
      </button>
      <button className="export-btn" onClick={onDownloadJSON}>
        Download JSON
      </button>
    </div>
  );
}
```

### Step 2: Verify build passes

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 3: Commit

```bash
git add frontend/src/components/ExportBar.jsx
git commit -m "feat: add ExportBar component with print and JSON download buttons"
```

---

## Task 4: Wire Everything into App.jsx

**Files:**
- Modify: `frontend/src/App.jsx`

### Step 1: Add imports at the top of App.jsx

After the existing imports, add:

```jsx
import DrawerDiagram from './components/DrawerDiagram';
import ExportBar from './components/ExportBar';
```

### Step 2: Add handleDownloadJSON function

Add this function inside the `App` component, after `handleReset`:

```jsx
  function handleDownloadJSON() {
    const data = { config: form, result };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'drawer-calc.json';
    a.click();
    URL.revokeObjectURL(url);
  }
```

### Step 3: Add DrawerDiagram and ExportBar to the JSX

In the return statement, inside `<main className="app-main">`, add these two elements after the existing `<section className="results-panel">`:

```jsx
        {result && <DrawerDiagram result={result} />}
        {result && <ExportBar onDownloadJSON={handleDownloadJSON} />}
```

The full `<main>` block should look like:

```jsx
      <main className="app-main">
        {fetchError && <div className="fetch-error">{fetchError}</div>}

        <section className="form-panel">
          <InputForm ... />
          <SpacingConfig ... />
        </section>

        <section className="results-panel">
          <ResultsDisplay result={result} warnings={warnings} errors={errors} />
        </section>

        {result && <DrawerDiagram result={result} />}
        {result && <ExportBar onDownloadJSON={handleDownloadJSON} />}
      </main>
```

### Step 4: Verify build passes

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 5: Commit

```bash
git add frontend/src/App.jsx
git commit -m "feat: wire DrawerDiagram and ExportBar into App, add handleDownloadJSON"
```

---

## Task 5: CSS Styles

**Files:**
- Modify: `frontend/src/App.css`

### Step 1: Append the new styles at the end of App.css

```css
/* ── Diagram section ──────────────────────────────────── */

.diagram-section {
  grid-column: 1 / -1;
  background: #fff;
  border: 1px solid #dde1ea;
  border-radius: 10px;
  padding: 1.5rem;
}

.diagram-heading {
  font-size: 1rem;
  font-weight: 600;
  color: #444;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 1rem;
}

.diagram-views {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
  align-items: flex-start;
}

.diagram-view {
  flex: 0 0 auto;
}

.diagram-view-title {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #555;
  margin-bottom: 0.5rem;
}

/* ── Export bar ───────────────────────────────────────── */

.export-bar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #fff;
  border: 1px solid #dde1ea;
  border-radius: 10px;
}

.export-bar-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-right: 0.25rem;
}

.export-btn {
  padding: 0.4rem 0.9rem;
  background: none;
  border: 1px solid #bcc3d0;
  border-radius: 6px;
  color: #333;
  font-size: 0.875rem;
  transition: background 0.15s, border-color 0.15s;
}

.export-btn:hover {
  background: #f0f2f6;
  border-color: #4a6fa5;
  color: #4a6fa5;
}

/* ── Cut list table ───────────────────────────────────── */

.cut-list thead th {
  text-align: left;
  padding: 0.3rem 0.4rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid #dde1ea;
}

.cut-list td:nth-child(2) {
  text-align: center;
}

.cut-list .na-cell {
  color: #999;
  font-style: italic;
  font-size: 0.85rem;
}

/* ── Print styles ─────────────────────────────────────── */

@media print {
  .app-header p,
  .form-panel,
  .export-bar,
  .fetch-error {
    display: none !important;
  }

  .app {
    max-width: 100%;
    padding: 0;
  }

  .app-main {
    display: block;
  }

  .results-panel,
  .diagram-section {
    border: none;
    padding: 0;
    margin-bottom: 1.5rem;
  }

  .app-header h1 {
    font-size: 1.4rem;
  }
}
```

### Step 2: Verify build passes

```bash
cd frontend && npm run build
```

Expected: No errors.

### Step 3: Commit

```bash
git add frontend/src/App.css
git commit -m "feat: add CSS for diagram section, export bar, cut list, and print styles"
```

---

## Task 6: Smoke Test

### Step 1: Start both servers

Terminal 1:
```bash
cd backend && npm run dev
```

Terminal 2:
```bash
cd frontend && npm run dev
```

Open `http://localhost:5173` in the browser.

### Step 2: Verify these things visually

1. Enter cavity width = 600, cavity height = 800, number of drawers = 3
2. After auto-calculation:
   - Results panel shows summary cards + breakdown tables
   - **Diagram section appears below** with two SVGs side-by-side
     - Vertical: shows "Top spacing", "Drawer 3", "Gap", "Drawer 2", "Gap", "Drawer 1", "Bottom spacing" from top to bottom
     - Horizontal: shows "Slide", "Panel", "Drawer box", "Panel", "Slide" left to right with mm labels
   - **Cut list** at the bottom of results: 3 front pieces, 3 back pieces, 6 side pieces (N/A)
   - **Export bar** appears below the diagram with "Print" and "Download JSON" buttons
3. Click "Download JSON" — browser should download a file named `drawer-calc.json`
4. Open the JSON and verify it contains `{ config: { cavityWidth: 600, ... }, result: { ... } }`
5. Click "Print" — print dialog opens; verify form is hidden and only results/diagram visible

### Step 3: Run backend tests to confirm no regression

```bash
cd backend && npm test
```

Expected: 20 tests, all passing.

---

## Task 7: Update PROJECT_PLAN.md

**Files:**
- Modify: `PROJECT_PLAN.md`

### Step 1: Mark Phase 4 as complete in PROJECT_PLAN.md

Find the Phase 4 section:
```markdown
### Phase 4: Enhanced Display 📋 TODO
```

Replace it with:
```markdown
### Phase 4: Enhanced Display ✅ COMPLETED

What was implemented:
1. ✅ **SVG diagram** — `DrawerDiagram.jsx` with proportional vertical + horizontal cross-sections, live preview
2. ✅ **Cut list** — front/back/side piece counts and lengths added to `ResultsDisplay`
3. ✅ **Export** — Print-friendly layout via `@media print`, JSON download via Blob API in `ExportBar.jsx`

**Design doc:** `docs/plans/2026-02-26-phase4-design.md`
**Implementation plan:** `docs/plans/2026-02-26-phase4-implementation.md`

---

### Phase 5: Future Enhancements (Post-MVP)
```

Also update the `## 🎯 Current Status & Next Steps` header at the top:

Change:
```markdown
**Current Phase:** Phase 3 Complete ✅ → Moving to Phase 4 📋
```
To:
```markdown
**Current Phase:** Phase 4 Complete ✅ → Moving to Phase 5 📋
```

And in the **What's Done** list, add:
```markdown
- ✅ SVG diagram, cut list, print layout, JSON export (Phase 4)
```

Also update **To Resume Development** section to mention Phase 5.

And update CLAUDE.md header line:
```
**Phase:** Phase 3 Complete ✅ → Phase 4 Next 📋
```
to:
```
**Phase:** Phase 4 Complete ✅ → Phase 5 Next 📋
```

### Step 2: Commit

```bash
git add PROJECT_PLAN.md CLAUDE.md
git commit -m "docs: mark Phase 4 complete in PROJECT_PLAN.md and CLAUDE.md"
```
