# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current Implementation Status

**Phase:** Phase 5 Complete ✅ → Phase 6 Next 📋

**Completed:**
- Backend API fully operational (see `backend/` directory)
- React + Vite frontend implemented (see `frontend/` directory)
- All backend tests passing (run `cd backend && npm test`) — 23 tests
- Frontend validation, live recalculation, assembly method selector, SpacingConfig UX, accessibility
- SVG diagram (DrawerDiagram.jsx), cut list, print layout, JSON download export (Phase 4)
- Unit toggle (mm/in), drawer depth input, side piece length, clipboard copy (Phase 5)

**To Resume Development:**
See `PROJECT_PLAN.md` for ideas. Phase 6 involves multiple assembly methods, non-equal drawer heights, and save/load configurations.

---

## Project Overview

Drawer Calculator — A web application to calculate drawer spacing and dimensions for cabinet construction, with support for different assembly methods and configurations.

**Technology Stack:**
- Backend: Node.js + Express ✅ (port 3001)
- Frontend: React + Vite ✅ (port 5173)
- API: RESTful JSON API ✅ (operational)

---

## Running the App

Both servers must be running simultaneously.

### Backend

```bash
cd backend

npm install          # Install dependencies
npm run dev          # Development server (auto-reload) on port 3001
npm start            # Production server
npm test             # Run unit tests (20 tests)
npm test -- --watch  # Watch mode
```

### Frontend

```bash
cd frontend

npm install          # Install dependencies
npm run dev          # Dev server on port 5173 (proxies /api → port 3001)
npm run build        # Production build (also used to verify no errors)
npm run preview      # Preview production build
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints

- `GET /api/health` — Health check
- `GET /api/defaults` — Get default configuration values
- `GET /api/assembly-methods` — Get available assembly methods
- `POST /api/calculate` — Calculate drawer dimensions

Example calculation request:
```json
{
  "cavityWidth": 600,
  "cavityHeight": 800,
  "numberOfDrawers": 4,
  "bottomSpacing": 50,
  "topSpacing": 50,
  "drawerSpacing": 20,
  "slideSpacing": 12.7,
  "sidePanelThickness": 18,
  "assemblyMethod": "butt_join"
}
```

---

## Code Architecture

### Backend Structure

```
backend/
├── src/
│   ├── models/
│   │   ├── assemblyMethods.js    # Assembly method definitions (butt join, etc.)
│   │   └── defaults.js           # Default configuration values
│   ├── services/
│   │   └── drawerCalculator.js   # Core calculation algorithms
│   ├── routes/
│   │   └── api.js                # All API routes
│   └── server.js                 # Express app setup
└── tests/
    └── drawerCalculator.test.js  # Unit tests (20 tests)
```

### Frontend Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── InputForm.jsx         # Cavity dims, drawer count, drawer depth inputs
│   │   ├── SpacingConfig.jsx     # Collapsible advanced spacing options
│   │   ├── ResultsDisplay.jsx    # Results summary + breakdowns + cut list
│   │   ├── DrawerDiagram.jsx     # SVG layout diagram
│   │   ├── ExportBar.jsx         # Print, Download JSON, Copy Cut List
│   │   └── UnitToggle.jsx        # mm/in segmented control
│   ├── services/
│   │   └── api.js                # API client (fetchDefaults, fetchAssemblyMethods, calculate)
│   ├── utils/
│   │   └── units.js              # toMm, fromMm, fmtUnit, NUMERIC_FORM_KEYS
│   ├── App.jsx                   # Root component + state management
│   ├── App.css                   # Application styles
│   └── index.css                 # Base/reset styles
├── vite.config.js                # Vite config (proxy: /api → port 3001)
└── package.json
```

### Assembly Methods

The system is designed to support multiple assembly methods. Currently implemented:

**Butt Join:** Side panels with end grain visible from front.
- Horizontal order (left → right): left slide | left side panel (end grain) | drawer box | right side panel (end grain) | right slide
- The drawer box front and back pieces span the width between the cabinet side panels
- Stored in `assemblyMethods.js`, designed for future extension (rabbet, dado, etc.)

### Calculation Logic

**Horizontal calculation (front and back piece length):**
```
frontBackPieceLength = cavityWidth - (slideSpacing × 2) - (sidePanelThickness × 2)
```
The side panel thicknesses are the **cabinet** side panels (end grain visible), not the drawer box sides.

**Vertical calculation (drawer heights):**
```
availableHeight = cavityHeight - bottomSpacing - topSpacing - (drawerSpacing × (numberOfDrawers - 1))
drawerHeight = availableHeight / numberOfDrawers
```

All calculations are in `backend/src/services/drawerCalculator.js` with comprehensive validation.

### Frontend Data Flow

1. On mount, `App.jsx` calls `fetchDefaults()` and `fetchAssemblyMethods()` in parallel → populates form and assembly method dropdown
2. User fills in cavity dims and drawer count; results auto-calculate after 500ms debounce (live recalculation)
3. Inline validation errors appear per-field after each field is blurred; Calculate button is disabled while form is invalid
4. On submit (or auto-calc), `App.jsx` calls `calculate(form)` → sends full config to `POST /api/calculate`
5. Response is passed to `ResultsDisplay` — either shows results or errors
6. Advanced Options (SpacingConfig) highlights fields that differ from defaults with a blue accent; open/closed state persists across re-renders

---

## Important Terminology ⚠️

**Critical:** Always use accurate terminology when referring to drawer components:

- ✅ **"front/back piece length"** — the length of the front and back pieces of the drawer box
- ❌ NOT "drawer box width" — the drawer box is assembled from multiple pieces

**Why this matters:**
The drawer box is constructed from:
1. Front piece (calculated length)
2. Back piece (same length as front)
3. Two side pieces (length = drawer depth — not yet calculated)

The calculation determines the **length of the front and back pieces**:
```
cavity width - (slide spacing × 2) - (side panel thickness × 2)
```

"Side panel thickness" = the **cabinet** side panels (end grain visible from front), NOT the drawer box side pieces.

---

## Testing

**Backend unit tests:**
```bash
cd backend && npm test   # 23 tests, all must pass
```

Tests cover:
- Input validation
- Horizontal calculation (front/back piece length)
- Vertical calculation (drawer heights)
- Edge cases (single drawer, no spacing, insufficient space)
- Error handling

**Frontend build verification:**
```bash
cd frontend && npm run build   # Must complete without errors
```

All tests must pass and the frontend must build cleanly before committing changes.

---

## Development Notes

- **Unit system:** mm/in toggle in header; API always receives mm; `frontend/src/utils/units.js` handles conversion
- **Drawer depth:** Optional input in Drawer Configuration; produces `sidePieceLength` in result
- **Equal drawer sizes:** Current implementation assumes all drawers are equal height
- **Extensibility:** The system is designed to support:
  - Multiple assembly methods (future — Phase 6)
  - Non-equal drawer heights (future — Phase 6)
  - Drawer face calculations (future — Phase 6)
  - Save/load configurations (future — Phase 6)

---

## Phase 6 Next Steps

See `PROJECT_PLAN.md` Phase 6 section for ideas. Key items:

1. **Multiple assembly methods** — rabbet joint, dado joint, face frame support
2. **Non-equal drawer heights** — custom height ratios per drawer
3. **Drawer face calculations** — face dimensions based on drawer box + reveal
4. **Save/load configurations** — localStorage or database persistence
