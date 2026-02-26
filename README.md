# Drawer Calculator

A web application to calculate drawer spacing and dimensions for cabinet construction, with support for different assembly methods and configurations.

## Project Status

**Current Phase:** Phase 2 Complete ✅ → Phase 3 Next 📋

- ✅ Backend API operational
- ✅ React frontend implemented
- 📋 Phase 3: Customization UI enhancements (next)

See **[STATUS.md](STATUS.md)** for quick overview and resume guide.

## Documentation

- **[STATUS.md](STATUS.md)** - Current implementation status and quick resume guide
- **[PROJECT_PLAN.md](PROJECT_PLAN.md)** - Complete project plan with all phases
- **[CLAUDE.md](CLAUDE.md)** - Technical documentation for Claude Code

## Quick Start

Both servers must be running for the app to work.

### Backend

```bash
cd backend
npm install
npm run dev     # Start API server on port 3001
npm test        # Run unit tests
```

### Frontend

```bash
cd frontend
npm install
npm run dev     # Start dev server on port 5173
```

Open `http://localhost:5173` in your browser.

## Technology Stack

- **Backend:** Node.js + Express (port 3001) ✅
- **Frontend:** React + Vite (port 5173) ✅
- **API:** RESTful JSON API ✅

## What It Does

Calculates drawer box dimensions for cabinet construction:
- Takes cavity dimensions (width, height) and number of drawers
- Calculates the **front/back piece length** for drawer boxes (see terminology note below)
- Calculates drawer heights with equal distribution
- Applies customizable spacing (top, bottom, between drawers, slides, side panel thickness)
- Shows full horizontal and vertical breakdowns
- Validates inputs and surfaces errors and warnings

## Current Features

### Backend (Phase 1)
- ✅ Calculate front/back piece lengths for drawer boxes
- ✅ Calculate drawer heights with equal distribution
- ✅ Customizable spacing parameters
- ✅ Input validation with helpful error messages
- ✅ Warnings for unusually small dimensions
- ✅ RESTful API with four endpoints
- ✅ 20 unit tests, all passing

### Frontend (Phase 2)
- ✅ Cavity dimension inputs (width, height)
- ✅ Drawer count input
- ✅ Advanced spacing configuration (collapsible) with "Reset to Defaults"
- ✅ Loads defaults automatically from backend on startup
- ✅ Summary cards for key results (front/back piece length, drawer height)
- ✅ Full horizontal and vertical breakdown tables
- ✅ Warnings and validation error display
- ✅ Loading states and network error handling

## Important Terminology

This project uses accurate woodworking terminology:
- We calculate **"front/back piece length"** — not "drawer box width"
- The drawer box is assembled from front, back, and side pieces
- The front and back pieces span the space between the cabinet side panels

## Planned Features (Future Phases)

- **Phase 3:** Enhanced spacing controls, frontend validation, reset UX improvements
- **Phase 4:** Visual SVG diagram of drawer layout, export functionality, detailed cut list
- **Phase 5:** Multiple assembly methods, non-equal drawer heights, drawer face calculations

## License

ISC
