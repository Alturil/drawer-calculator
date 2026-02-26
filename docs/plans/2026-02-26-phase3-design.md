# Phase 3 Design — Customization UI Enhancements

**Date:** 2026-02-26
**Status:** Approved

## Summary

Improve frontend UX with inline validation, live recalculation, an assembly method selector, and accessibility improvements. All changes are frontend-only; no backend changes needed.

## Architecture Decision

**Centralized state in App.jsx.** All validation logic lives in a single `validate(form)` function. Field errors are passed down as props. Live recalculation is driven by a `useEffect` in `App.jsx`.

---

## 1. Frontend Input Validation

A `validate(form)` function runs on every form change and returns `fieldErrors: Record<string, string>`.

**Rules:**
- `cavityWidth`: required, positive number
- `cavityHeight`: required, positive number
- `numberOfDrawers`: required, integer ≥ 1

**Display:**
- Inline error text below each field (red, small font)
- Field input gets `aria-invalid="true"` and `aria-describedby="<field>-error"` when invalid
- Error message element gets `id="<field>-error"` and `role="alert"`
- Calculate button and auto-calc are gated: both require `Object.keys(fieldErrors).length === 0`

---

## 2. Assembly Method Selector

- `fetchAssemblyMethods()` called on mount in `App.jsx` (alongside `fetchDefaults()`)
- Result stored as `assemblyMethods` in App state
- `assemblyMethod` field added to `InputForm`'s "Drawer Configuration" section as a `<select>`
- Falls back gracefully if only one option exists (select still rendered, just one option)
- Proper `<label htmlFor>` pairing

---

## 3. Live / Auto Recalculation

- `useEffect` in `App.jsx` watches `form` state
- If `fieldErrors` is empty, fires debounced (500ms) `runCalculation()`
- Manual Calculate button calls same `runCalculation()` immediately (no debounce)
- Both paths share the same result/error state

---

## 4. SpacingConfig UX

- `open` state lifted from `SpacingConfig` into `App.jsx` — passed as prop, survives re-renders
- Each spacing field compared to `defaults[name]`; if different:
  - Input gets CSS class `input--modified` (blue left border)
  - Label gets a small coloured dot indicator
- "Reset to Defaults" button clears all modifications back to default values

---

## 5. Accessibility

- All existing `htmlFor`/`id` label pairs retained
- New fields (`assemblyMethod` select) get proper labels
- Invalid fields: `aria-invalid="true"` + `aria-describedby`
- Error elements: `id` matching `aria-describedby` + `role="alert"`
- Toggle button for Advanced Options already has `aria-expanded` (keep it)

---

## Files to Change

| File | Changes |
|------|---------|
| `frontend/src/App.jsx` | Add `validate()`, `assemblyMethods` state, `open` state, `useEffect` debounce, `runCalculation()` |
| `frontend/src/components/InputForm.jsx` | Accept `fieldErrors` + `assemblyMethods` props; render errors + select |
| `frontend/src/components/SpacingConfig.jsx` | Accept `open`/`onToggle` props; add modified-field highlighting |
| `frontend/src/App.css` | Add `.field-error`, `.input--modified`, `.field-label--modified` styles |
