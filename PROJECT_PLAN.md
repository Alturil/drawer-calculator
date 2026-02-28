# Drawer Calculator Web App - Project Plan

## 🎯 Current Status & Next Steps

**Current Phase:** Phase 5 Complete ✅ → Moving to Phase 6 📋

**What's Done:**
- ✅ Backend API fully implemented and tested (Node.js + Express)
- ✅ Core calculation logic with proper terminology (front/back piece length)
- ✅ 23 unit tests, all passing
- ✅ Four API endpoints operational
- ✅ React + Vite frontend with full results display
- ✅ Frontend validation, live recalculation, assembly method selector, SpacingConfig UX, accessibility
- ✅ SVG diagram, cut list, print layout, JSON export (Phase 4)
- ✅ Unit toggle (mm/in), drawer depth input, side piece length, clipboard copy (Phase 5)

**Next Phase: Future Enhancements**
To resume: See "Phase 6" section below for ideas.
See `docs/plans/` for previous implementation plans.

---

## Project Overview

A web application to calculate drawer spacing and dimensions for cabinet construction, with support for different assembly methods and configurations.

## Core Requirements

### Phase 1: Basic Calculator (MVP)
- Metric system by default
- Calculate spacing for equal-sized drawers
- Support butt join assembly method
- Customizable spacing parameters

### Input Parameters
1. **Cavity Dimensions**
   - Width (mm)
   - Height (mm)

2. **Drawer Configuration**
   - Number of drawers (integer)

3. **Spacing Configuration** (with defaults)
   - Bottom spacing (default: 50mm)
   - Top spacing (default: 50mm)
   - Spacing between drawers (default: 20mm)
   - Slide spacing (left & right) (default: 12.7mm per side for standard undermount slides)

### Assembly Method: Butt Join

**Horizontal component order (left to right, front view):**
1. Left slide space
2. Left side panel (end grain visible)
3. Drawer box (made of front, back, and side pieces)
4. Right side panel (end grain visible)
5. Right slide space

**Note on drawer box construction:**
The drawer box is assembled from:
- Front piece (length = cavity width - slide spaces - side panel thicknesses)
- Back piece (same length as front piece)
- Two side pieces (length = drawer depth, to be calculated later)

**Vertical component order (bottom to top):**
1. Bottom spacing
2. Drawer 1
3. Inter-drawer spacing
4. Drawer 2
5. Inter-drawer spacing
6. ...
7. Drawer N
8. Top spacing

**Note:** This is one assembly method. The system should be designed to support multiple assembly methods in the future (e.g., rabbet joints, dado joints, face frame vs frameless).

## Technical Architecture

### Technology Stack
- **Backend:** Node.js + Express
- **Frontend:** React (Create React App or Vite)
- **API:** RESTful JSON API
- **Data Storage:** Initially in-memory, designed for future database integration

### Project Structure
```
drawer-calculator/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── assemblyMethods.js      # Assembly method definitions
│   │   │   └── calculationConfig.js    # Configuration model
│   │   ├── services/
│   │   │   └── drawerCalculator.js     # Core calculation logic
│   │   ├── routes/
│   │   │   └── api.js                  # API endpoints
│   │   └── server.js                   # Express app setup
│   ├── tests/
│   │   └── drawerCalculator.test.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── InputForm.jsx           # User input form
│   │   │   ├── ResultsDisplay.jsx      # Calculation results
│   │   │   ├── SpacingConfig.jsx       # Spacing customization
│   │   │   └── DiagramVisualizer.jsx   # Visual representation (future)
│   │   ├── services/
│   │   │   └── api.js                  # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── PROJECT_PLAN.md
```

## Data Models

### AssemblyMethod
```javascript
{
  id: "butt_join",
  name: "Butt Join",
  description: "Side panels with end grain visible from front",
  horizontalComponents: [
    { type: "slide", side: "left" },
    { type: "sidePanel", thickness: "variable" },
    { type: "drawerBox", width: "calculated" },
    { type: "sidePanel", thickness: "variable" },
    { type: "slide", side: "right" }
  ]
}
```

### CalculationConfig
```javascript
{
  cavityWidth: number,        // mm
  cavityHeight: number,       // mm
  numberOfDrawers: number,
  assemblyMethod: string,     // "butt_join" initially

  // Spacing parameters
  bottomSpacing: number,      // mm, default: 50
  topSpacing: number,         // mm, default: 50
  drawerSpacing: number,      // mm, default: 20
  slideSpacing: number,       // mm per side, default: 12.7

  // Material thickness (for butt join)
  sidePanelThickness: number  // mm, default: 18
}
```

### CalculationResult
```javascript
{
  // Drawer box piece dimensions (box is made of front, back, and side pieces)
  frontBackPieceLength: number,     // Length of front and back pieces
  drawerHeight: number,             // Height per drawer
  totalDrawerHeight: number,        // Sum of all drawer heights

  // Breakdown
  horizontalBreakdown: {
    leftSlideSpace: number,
    leftSidePanelThickness: number,
    frontBackPieceLength: number,   // Length of front/back pieces of drawer box
    rightSidePanelThickness: number,
    rightSlideSpace: number,
    total: number                   // Should equal cavityWidth
  },

  verticalBreakdown: {
    bottomSpacing: number,
    drawers: [
      { index: 1, height: number },
      { index: 2, height: number },
      // ...
    ],
    spacingBetweenDrawers: number[], // Array of spacing values
    topSpacing: number,
    total: number                    // Should equal cavityHeight
  },

  // Validation
  isValid: boolean,
  errors: string[],                 // e.g., "Insufficient space for drawers"
  warnings: string[]                // e.g., "Very small dimensions"
}
```

## API Endpoints

### POST /api/calculate
**Request Body:**
```json
{
  "cavityWidth": 600,
  "cavityHeight": 800,
  "numberOfDrawers": 4,
  "assemblyMethod": "butt_join",
  "bottomSpacing": 50,
  "topSpacing": 50,
  "drawerSpacing": 20,
  "slideSpacing": 12.7,
  "sidePanelThickness": 18
}
```

**Response:**
```json
{
  "success": true,
  "result": { /* CalculationResult object */ }
}
```

### GET /api/assembly-methods
**Response:**
```json
{
  "methods": [
    {
      "id": "butt_join",
      "name": "Butt Join",
      "description": "..."
    }
  ]
}
```

### GET /api/defaults
**Response:**
```json
{
  "bottomSpacing": 50,
  "topSpacing": 50,
  "drawerSpacing": 20,
  "slideSpacing": 12.7,
  "sidePanelThickness": 18,
  "assemblyMethod": "butt_join"
}
```

## Calculation Logic

### Horizontal Calculation (Front and Back Piece Length)
For butt join assembly, the drawer box is made of front, back, and side pieces.
The front and back pieces have a length calculated as:
```
frontBackPieceLength = cavityWidth
  - (slideSpacing × 2)           // Left and right slide spaces
  - (sidePanelThickness × 2)     // Left and right side panels (end grain visible)
```

**Important:** This is the length of the front and back pieces, NOT the overall "drawer box width".
The drawer box is assembled from these front/back pieces plus two side pieces.

### Vertical Calculation (Drawer Heights)
```
availableHeight = cavityHeight
  - bottomSpacing
  - topSpacing
  - (drawerSpacing × (numberOfDrawers - 1))  // Spaces between drawers

drawerHeight = availableHeight / numberOfDrawers
```

### Validation
- Check if `drawerHeight > 0`
- Check if `frontBackPieceLength > 0`
- Warn if dimensions are unusually small (e.g., < 50mm)
- Ensure all inputs are positive numbers

## Implementation Phases

### Phase 1: Backend Setup & Core Logic ✅ COMPLETED
**Status:** Complete
**Completed:** All backend functionality implemented and tested

What was implemented:
1. ✅ Initialized Node.js project with Express
2. ✅ Implemented calculation service with butt join method
   - Correct terminology: calculates front/back piece length (not "drawer box width")
   - Drawer box is assembled from front, back, and side pieces
3. ✅ Created API endpoints:
   - `POST /api/calculate` - Calculate drawer dimensions
   - `GET /api/defaults` - Get default values
   - `GET /api/assembly-methods` - List available methods
   - `GET /api/health` - Health check
4. ✅ Wrote comprehensive unit tests (20 tests, all passing)
5. ✅ Set up error handling and validation

**Files created:**
- `backend/src/server.js` - Express server
- `backend/src/services/drawerCalculator.js` - Core calculation logic
- `backend/src/models/assemblyMethods.js` - Assembly method definitions
- `backend/src/models/defaults.js` - Default configuration values
- `backend/src/routes/api.js` - API endpoints
- `backend/tests/drawerCalculator.test.js` - Unit tests

**How to run:**
```bash
cd backend
npm install
npm run dev  # Development server on port 3001
npm test     # Run tests
```

---

### Phase 2: Frontend Setup & Basic UI ✅ COMPLETED
**Status:** Complete
**Goal:** Create a React frontend that consumes the backend API

What was implemented:
1. ✅ Initialized React + Vite project in `frontend/`
2. ✅ Configured Vite proxy: `/api` → `http://localhost:3001`
3. ✅ Created project structure:
   - `frontend/src/components/` — React components
   - `frontend/src/services/api.js` — API client
   - `frontend/src/App.jsx` — Main app component with state
4. ✅ Input form component (`InputForm.jsx`):
   - Cavity width input (mm)
   - Cavity height input (mm)
   - Number of drawers input
5. ✅ Advanced spacing configuration (`SpacingConfig.jsx`):
   - Bottom spacing, top spacing, drawer spacing, slide spacing, side panel thickness
   - Collapsible "Advanced Options" section
   - "Reset to Defaults" button
6. ✅ API client service (`services/api.js`):
   - `fetchDefaults()` — loads defaults on startup
   - `calculate(config)` — POSTs to `/api/calculate`
   - Network error handling
7. ✅ Results display (`ResultsDisplay.jsx`):
   - Summary cards for front/back piece length and drawer height
   - Full horizontal breakdown table
   - Full vertical breakdown table (each drawer + gaps)
   - Warnings (yellow) and validation errors (red)
8. ✅ App-level UX:
   - Loads defaults automatically on mount
   - Loading state during API request
   - Backend connectivity error banner

**Files created:**
- `frontend/vite.config.js` — Vite config with API proxy
- `frontend/src/App.jsx` — Root component + state management
- `frontend/src/App.css` — Application styles
- `frontend/src/index.css` — Base/reset styles
- `frontend/src/services/api.js` — API client
- `frontend/src/components/InputForm.jsx`
- `frontend/src/components/SpacingConfig.jsx`
- `frontend/src/components/ResultsDisplay.jsx`

**How to run:**
```bash
# Terminal 1
cd backend && npm run dev    # API server on port 3001

# Terminal 2
cd frontend && npm run dev   # Dev server on port 5173
```

---

### Phase 3: Customization UI Enhancements ✅ COMPLETED
**Status:** Complete
**Goal:** Improve UX polish and add frontend-side validation

What was implemented:
1. ✅ **Frontend input validation** — `validate(form)` in App.jsx; per-field errors shown after blur via `touched` state; Calculate button disabled when invalid
2. ✅ **Assembly method selector** — `<select>` in Drawer Configuration, populated from `GET /api/assembly-methods` on mount
3. ✅ **Live/auto recalculation** — 500ms debounced `useEffect` in App.jsx; `runCalculation()` shared by auto-calc and manual Calculate button
4. ✅ **SpacingConfig UX** — `open` state lifted to App.jsx (persists across renders); modified fields highlighted with blue accent border and bold label
5. ✅ **Accessibility** — `aria-invalid`, `aria-describedby`, `role="alert"` on errors; `aria-expanded`, `aria-controls` on toggle

**Design doc:** `docs/plans/2026-02-26-phase3-design.md`
**Implementation plan:** `docs/plans/2026-02-26-phase3-implementation.md`

---

### Phase 4: Enhanced Display ✅ COMPLETED

What was implemented:
1. ✅ **SVG diagram** — `DrawerDiagram.jsx` with proportional vertical + horizontal cross-sections, live preview
2. ✅ **Cut list** — front/back/side piece counts and lengths added to `ResultsDisplay`
3. ✅ **Export** — Print-friendly layout via `@media print`, JSON download via Blob API in `ExportBar.jsx`

**Design doc:** `docs/plans/2026-02-26-phase4-design.md`
**Implementation plan:** `docs/plans/2026-02-26-phase4-implementation.md`

---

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

## Design Considerations for Future Extensibility

### Multiple Assembly Methods
The system is designed with `assemblyMethod` as a parameter. Each method will have:
- Different horizontal component arrangements
- Different thickness calculations
- Method-specific parameters

**Examples for future:**
- **Rabbet Joint:** Side panels recessed into top/bottom
- **Dado Joint:** Drawer bottoms in grooves
- **Face Frame:** Additional face frame thickness considerations

### Configuration Persistence
Currently in-memory, but API and models designed for easy database integration:
- User profiles
- Saved configurations
- Project management

### Drawer Face Calculations (Future)
Separate calculation phase for:
- Face dimensions based on drawer box + reveal
- Overlay vs inset faces
- Hardware placement

## Testing Strategy

### Backend Tests
- Unit tests for calculation functions
- Test edge cases (zero drawers, negative values, insufficient space)
- Test different assembly methods (when added)
- Integration tests for API endpoints

### Frontend Tests
- Component rendering tests
- Form validation tests
- API integration tests
- User interaction flows

## Development Workflow

1. Start with backend implementation (calculation logic is core)
2. Test calculations thoroughly before UI
3. Build basic React UI to consume API
4. Iterate on UX and add features
5. Add visual enhancements
6. Plan for future extensibility

## Success Metrics (MVP)

- User can input cavity dimensions and drawer count
- System accurately calculates drawer dimensions
- Results include detailed breakdown
- Spacing parameters are customizable
- System validates inputs and shows clear errors
- UI is intuitive and responsive
