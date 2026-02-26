# Phase 4 Design: Enhanced Display

**Date:** 2026-02-26
**Status:** Approved

## Scope

Three features implemented together:

1. **SVG Diagram** — live visual cross-section of the drawer layout
2. **Cut List** — table of piece counts and lengths
3. **Export** — print-friendly layout + JSON download

---

## 1. SVG Diagram

### Component

`frontend/src/components/DrawerDiagram.jsx`

Props: `result` (API result object or `null`). Renders nothing when `result` is null.

### Vertical Cross-Section (left half)

- Fixed SVG canvas: ~200px wide, ~320px tall
- Zones top-to-bottom: `top spacing → drawer N → gap → ... → drawer 1 → bottom spacing`
- Pixel height per zone = `(zone_mm / cavityHeight_mm) * usablePixelHeight`, clamped to 16px minimum
- Fill colors:
  - Drawers: blue tint (`#d6e4f7`)
  - Inter-drawer gaps: light grey (`#e8eaf0`)
  - Top/bottom spacing: slightly lighter (`#f0f2f6`)
- Labels: SVG `<text>` to the right of each zone, value in mm, connected by a short horizontal line

### Horizontal Cross-Section (right half)

- Fixed SVG canvas: ~320px wide, ~120px tall
- Zones left-to-right: `left slide → left panel → drawer box → right panel → right slide`
- Pixel width per zone = `(zone_mm / cavityWidth_mm) * usablePixelWidth`, clamped to 16px minimum
- Fill colors matching vertical: panels = grey, slide spaces = lighter grey, drawer box = blue tint
- Labels: SVG `<text>` below each zone

### Layout

```
+------------------+------------------+
| Form panel       | Results panel    |
+------------------+------------------+
|  Vertical diagram  |  Horiz. diagram  |  ← .diagram-section (full-width row)
+--------------------+------------------+
|  Export bar (Print + Download JSON)  |  ← only when result non-null
+--------------------------------------+
```

Both diagrams side-by-side in `<div className="diagram-section">` using flexbox with a gap.
The section only renders when `result` is non-null.

---

## 2. Cut List

### Placement

New section at the bottom of `ResultsDisplay.jsx`, below the vertical breakdown table.

### Display

Table with columns: Piece | Qty | Length

| Piece | Qty | Length |
|-------|-----|--------|
| Front piece | N | X.X mm |
| Back piece | N | X.X mm (same as front) |
| Side piece | 2N | N/A — depth not entered |

- `N` = `verticalBreakdown.drawers.length`
- Front/back length = `frontBackPieceLength`
- Side piece row displayed to set the pattern for Phase 5 when drawer depth is added

---

## 3. Export Features

### Print-Friendly Layout

- A "Print" button in `ExportBar.jsx`
- Calls `window.print()` on click
- `@media print` CSS rules in `App.css`:
  - Hide `.form-panel`, `.app-header p`, `.export-bar` buttons
  - Show results, diagram, and cut list cleanly
  - Force single-column layout

### JSON Download

- A "Download JSON" button in `ExportBar.jsx`
- Handler `handleDownloadJSON` in `App.jsx`:
  - Builds `{ config: { ...form }, result }` object
  - Serializes to JSON string
  - Creates a Blob + object URL
  - Triggers download via temporary `<a>` element with `download="drawer-calc.json"`
  - Revokes URL after click

### ExportBar Component

`frontend/src/components/ExportBar.jsx`

Props: `onDownloadJSON`, `disabled` (true when `result` is null)

```jsx
<div className="export-bar">
  <button onClick={() => window.print()}>Print</button>
  <button onClick={onDownloadJSON} disabled={disabled}>Download JSON</button>
</div>
```

---

## File Changes Summary

### New files

- `frontend/src/components/DrawerDiagram.jsx` — SVG diagram component
- `frontend/src/components/ExportBar.jsx` — print + JSON download buttons

### Modified files

- `frontend/src/App.jsx` — add `handleDownloadJSON`, pass `result`/`form` to new components, add `<DrawerDiagram>` and `<ExportBar>` to layout
- `frontend/src/components/ResultsDisplay.jsx` — add cut list section
- `frontend/src/App.css` — add `.diagram-section`, `.export-bar`, `@media print` styles

### Deferred to Phase 5

- Copy to clipboard
- Side piece length (requires drawer depth input)
