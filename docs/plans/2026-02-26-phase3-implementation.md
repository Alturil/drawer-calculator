# Phase 3: Customization UI Enhancements — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add frontend validation, live recalculation, an assembly method selector, SpacingConfig UX polish, and accessibility improvements to the drawer calculator frontend.

**Architecture:** Centralized state in App.jsx — a `validate(form)` function produces `fieldErrors`, a `useEffect` debounce drives auto-calculation, and `open` state for SpacingConfig is lifted to App. Components receive everything as props.

**Tech Stack:** React 18 + Vite, plain CSS, existing Express backend on port 3001.

**Verification:** No frontend unit test suite exists. Each task is verified by `cd frontend && npm run build` (must complete with zero errors) and manual browser check at `http://localhost:5173`.

---

### Task 1: CSS additions (styles for validation errors and modified fields)

**Files:**
- Modify: `frontend/src/App.css`

No tests required — CSS only. Build must still pass.

**Step 1: Add the new CSS rules to the bottom of `frontend/src/App.css`**

```css
/* ── Validation errors ────────────────────────────────── */

.field-error {
  color: #c0392b;
  font-size: 0.78rem;
  margin-top: 0.2rem;
  display: block;
}

.field-row input[aria-invalid="true"] {
  border-color: #c0392b;
  background: #fff5f5;
}

/* ── Modified spacing fields ──────────────────────────── */

.field-row input.input--modified {
  border-color: #4a6fa5;
  border-left-width: 3px;
}

.label--modified {
  font-weight: 600;
  color: #4a6fa5;
}

/* ── Assembly method select ───────────────────────────── */

.field-row select {
  width: 110px;
  padding: 0.35rem 0.6rem;
  border: 1px solid #bcc3d0;
  border-radius: 6px;
  background: #fafbfc;
  font-size: 0.9rem;
  transition: border-color 0.15s;
}

.field-row select:focus {
  outline: none;
  border-color: #4a6fa5;
  background: #fff;
}
```

**Step 2: Verify build passes**

```bash
cd frontend && npm run build
```

Expected: exits 0 with no errors.

---

### Task 2: Lift `open` state and add `assemblyMethods` to App.jsx

**Files:**
- Modify: `frontend/src/App.jsx`

**Step 1: Update imports and state**

At the top of `App.jsx`, add `fetchAssemblyMethods` to the import from `./services/api`:

```js
import { fetchDefaults, fetchAssemblyMethods, calculate } from './services/api';
```

**Step 2: Add new state variables inside `App()`**

After the existing `useState` declarations, add:

```js
const [assemblyMethods, setAssemblyMethods] = useState([]);
const [spacingOpen, setSpacingOpen] = useState(false);
```

**Step 3: Fetch assembly methods on mount**

Extend the `useEffect` that fetches defaults so it also fetches assembly methods:

```js
useEffect(() => {
  Promise.all([fetchDefaults(), fetchAssemblyMethods()])
    .then(([d, methods]) => {
      setDefaults(d);
      setForm(buildInitialForm(d));
      setAssemblyMethods(methods);
    })
    .catch(() =>
      setFetchError('Could not reach the backend. Make sure it is running on port 3001.')
    );
}, []);
```

**Step 4: Pass new props to SpacingConfig**

In the JSX, update the `<SpacingConfig>` element:

```jsx
<SpacingConfig
  values={form}
  defaults={defaults}
  onChange={handleChange}
  onReset={handleReset}
  open={spacingOpen}
  onToggle={() => setSpacingOpen((o) => !o)}
/>
```

**Step 5: Pass `assemblyMethods` to InputForm**

Update the `<InputForm>` element:

```jsx
<InputForm
  values={form}
  onChange={handleChange}
  onSubmit={handleSubmit}
  loading={loading}
  assemblyMethods={assemblyMethods}
/>
```

**Step 6: Verify build passes**

```bash
cd frontend && npm run build
```

Expected: exits 0. (SpacingConfig will ignore the new props for now — that's fine.)

---

### Task 3: Add validate() function and fieldErrors state to App.jsx

**Files:**
- Modify: `frontend/src/App.jsx`

**Step 1: Add the `validate` function above the `App` component**

```js
function validate(form) {
  const errors = {};
  if (form.cavityWidth === '' || form.cavityWidth <= 0) {
    errors.cavityWidth = 'Required — must be a positive number';
  }
  if (form.cavityHeight === '' || form.cavityHeight <= 0) {
    errors.cavityHeight = 'Required — must be a positive number';
  }
  if (
    form.numberOfDrawers === '' ||
    form.numberOfDrawers < 1 ||
    !Number.isInteger(Number(form.numberOfDrawers))
  ) {
    errors.numberOfDrawers = 'Required — must be a whole number ≥ 1';
  }
  return errors;
}
```

**Step 2: Add `fieldErrors` derived state inside `App()`**

After the existing state declarations:

```js
const fieldErrors = validate(form);
const isFormValid = Object.keys(fieldErrors).length === 0;
```

**Step 3: Gate `handleSubmit` on `isFormValid`**

Replace the start of `handleSubmit`:

```js
async function handleSubmit(e) {
  e.preventDefault();
  if (!isFormValid) return;
  // ... rest unchanged
```

**Step 4: Pass `fieldErrors` to InputForm**

Update the `<InputForm>` JSX element:

```jsx
<InputForm
  values={form}
  onChange={handleChange}
  onSubmit={handleSubmit}
  loading={loading}
  assemblyMethods={assemblyMethods}
  fieldErrors={fieldErrors}
/>
```

**Step 5: Verify build passes**

```bash
cd frontend && npm run build
```

---

### Task 4: Add live recalculation via useEffect debounce in App.jsx

**Files:**
- Modify: `frontend/src/App.jsx`

**Step 1: Extract `runCalculation` from `handleSubmit`**

Pull the core API call into its own function:

```js
async function runCalculation() {
  setLoading(true);
  setResult(null);
  setWarnings([]);
  setErrors([]);
  try {
    const data = await calculate(form);
    if (data.success) {
      setResult(data.result);
      setWarnings(data.warnings || []);
    } else {
      setErrors(data.errors || ['Unknown error']);
    }
  } catch {
    setErrors(['Network error — could not reach the backend.']);
  } finally {
    setLoading(false);
  }
}
```

**Step 2: Update `handleSubmit` to call `runCalculation`**

```js
async function handleSubmit(e) {
  e.preventDefault();
  if (!isFormValid) return;
  await runCalculation();
}
```

**Step 3: Add the debounced auto-calc `useEffect`**

After the existing `useEffect`:

```js
useEffect(() => {
  if (!isFormValid) return;
  const timer = setTimeout(() => {
    runCalculation();
  }, 500);
  return () => clearTimeout(timer);
}, [form]); // eslint-disable-line react-hooks/exhaustive-deps
```

**Step 4: Verify build passes**

```bash
cd frontend && npm run build
```

---

### Task 5: Update InputForm — add field errors, assembly method select

**Files:**
- Modify: `frontend/src/components/InputForm.jsx`

**Step 1: Replace the entire file with the updated version**

```jsx
export default function InputForm({ values, onChange, onSubmit, loading, assemblyMethods = [], fieldErrors = {} }) {
  function handleChange(e) {
    const { name, value } = e.target;
    onChange(name, value === '' ? '' : Number(value));
  }

  function handleSelectChange(e) {
    const { name, value } = e.target;
    onChange(name, value);
  }

  function fieldProps(name) {
    const hasError = Boolean(fieldErrors[name]);
    return {
      'aria-invalid': hasError ? 'true' : undefined,
      'aria-describedby': hasError ? `${name}-error` : undefined,
    };
  }

  return (
    <form className="input-form" onSubmit={onSubmit} noValidate>
      <div className="form-section">
        <h2>Cavity Dimensions</h2>
        <div className="field-row">
          <label htmlFor="cavityWidth">Width (mm)</label>
          <div>
            <input
              id="cavityWidth"
              name="cavityWidth"
              type="number"
              min="1"
              step="0.1"
              value={values.cavityWidth}
              onChange={handleChange}
              {...fieldProps('cavityWidth')}
            />
            {fieldErrors.cavityWidth && (
              <span id="cavityWidth-error" className="field-error" role="alert">
                {fieldErrors.cavityWidth}
              </span>
            )}
          </div>
        </div>
        <div className="field-row">
          <label htmlFor="cavityHeight">Height (mm)</label>
          <div>
            <input
              id="cavityHeight"
              name="cavityHeight"
              type="number"
              min="1"
              step="0.1"
              value={values.cavityHeight}
              onChange={handleChange}
              {...fieldProps('cavityHeight')}
            />
            {fieldErrors.cavityHeight && (
              <span id="cavityHeight-error" className="field-error" role="alert">
                {fieldErrors.cavityHeight}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h2>Drawer Configuration</h2>
        <div className="field-row">
          <label htmlFor="numberOfDrawers">Number of Drawers</label>
          <div>
            <input
              id="numberOfDrawers"
              name="numberOfDrawers"
              type="number"
              min="1"
              step="1"
              value={values.numberOfDrawers}
              onChange={handleChange}
              {...fieldProps('numberOfDrawers')}
            />
            {fieldErrors.numberOfDrawers && (
              <span id="numberOfDrawers-error" className="field-error" role="alert">
                {fieldErrors.numberOfDrawers}
              </span>
            )}
          </div>
        </div>
        {assemblyMethods.length > 0 && (
          <div className="field-row">
            <label htmlFor="assemblyMethod">Assembly Method</label>
            <select
              id="assemblyMethod"
              name="assemblyMethod"
              value={values.assemblyMethod}
              onChange={handleSelectChange}
            >
              {assemblyMethods.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <button type="submit" className="calculate-btn" disabled={loading}>
        {loading ? 'Calculating…' : 'Calculate'}
      </button>
    </form>
  );
}
```

**Step 2: Verify build passes**

```bash
cd frontend && npm run build
```

---

### Task 6: Update SpacingConfig — use lifted state, add modified highlighting

**Files:**
- Modify: `frontend/src/components/SpacingConfig.jsx`

**Step 1: Replace the entire file**

```jsx
const FIELDS = [
  { name: 'bottomSpacing', label: 'Bottom Spacing (mm)' },
  { name: 'topSpacing', label: 'Top Spacing (mm)' },
  { name: 'drawerSpacing', label: 'Spacing Between Drawers (mm)' },
  { name: 'slideSpacing', label: 'Slide Spacing per Side (mm)' },
  { name: 'sidePanelThickness', label: 'Side Panel Thickness (mm)' },
];

export default function SpacingConfig({ values, defaults, onChange, onReset, open, onToggle }) {
  function handleChange(e) {
    const { name, value } = e.target;
    onChange(name, value === '' ? '' : Number(value));
  }

  function isModified(name) {
    return values[name] !== defaults[name];
  }

  return (
    <div className="spacing-config">
      <button
        type="button"
        className="toggle-btn"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="spacing-fields"
      >
        Advanced Options {open ? '▲' : '▼'}
      </button>

      {open && (
        <div className="spacing-fields" id="spacing-fields">
          {FIELDS.map(({ name, label }) => {
            const modified = isModified(name);
            return (
              <div className="field-row" key={name}>
                <label
                  htmlFor={name}
                  className={modified ? 'label--modified' : undefined}
                >
                  {label}
                </label>
                <input
                  id={name}
                  name={name}
                  type="number"
                  min="0"
                  step="0.1"
                  value={values[name]}
                  onChange={handleChange}
                  placeholder={defaults[name]}
                  className={modified ? 'input--modified' : undefined}
                />
              </div>
            );
          })}
          <button type="button" className="reset-btn" onClick={onReset}>
            Reset to Defaults
          </button>
        </div>
      )}
    </div>
  );
}
```

**Step 2: Verify build passes**

```bash
cd frontend && npm run build
```

---

### Task 7: Final end-to-end browser verification

Start both servers and verify all five Phase 3 features work:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open `http://localhost:5173` and verify:

1. **Validation:** Submit with empty fields → inline errors appear under each field. Fill valid values → errors clear.
2. **Live recalculation:** Fill valid cavity dims + drawer count → results appear automatically within ~500ms without pressing Calculate.
3. **Assembly method:** Open Advanced Options (or check Drawer Configuration) — "Butt Join" dropdown appears and is selectable.
4. **SpacingConfig persist:** Open Advanced Options, change a value, trigger a re-render (any input change) — panel stays open.
5. **Modified highlight:** Change a spacing value from its default → label turns blue and input gets a blue left border. Reset to Defaults → highlighting clears.
6. **Accessibility:** Tab through all fields; all reachable. Screen-reader check: error messages announced (role="alert").

Also run backend tests to confirm nothing regressed:

```bash
cd backend && npm test
```

Expected: 20 tests passing.
