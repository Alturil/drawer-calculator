import { useState, useEffect, useCallback } from 'react';
import InputForm from './components/InputForm';
import SpacingConfig from './components/SpacingConfig';
import ResultsDisplay from './components/ResultsDisplay';
import { fetchDefaults, fetchAssemblyMethods, calculate } from './services/api';
import './App.css';
import DrawerDiagram from './components/DrawerDiagram';
import ExportBar from './components/ExportBar';

const EMPTY_DEFAULTS = {
  bottomSpacing: 50,
  topSpacing: 50,
  drawerSpacing: 20,
  slideSpacing: 12.7,
  sidePanelThickness: 18,
  assemblyMethod: 'butt_join',
};

function buildInitialForm(defaults) {
  return {
    cavityWidth: '',
    cavityHeight: '',
    numberOfDrawers: '',
    ...defaults,
  };
}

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

export default function App() {
  const [defaults, setDefaults] = useState(EMPTY_DEFAULTS);
  const [form, setForm] = useState(buildInitialForm(EMPTY_DEFAULTS));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [errors, setErrors] = useState([]);
  const [fetchError, setFetchError] = useState(null);
  const [assemblyMethods, setAssemblyMethods] = useState([]);
  const [spacingOpen, setSpacingOpen] = useState(false);
  const [touched, setTouched] = useState({});

  const fieldErrors = validate(form);
  const isFormValid = Object.keys(fieldErrors).length === 0;

  const visibleFieldErrors = Object.fromEntries(
    Object.entries(fieldErrors).filter(([key]) => touched[key])
  );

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

  function handleChange(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }));
  }

  function handleReset() {
    setForm((f) => ({ ...f, ...defaults }));
  }

  function handleDownloadJSON() {
    if (!result) return;
    const data = { config: form, result };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'drawer-calc.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  const runCalculation = useCallback(async () => {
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
  }, [form]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isFormValid) return;
    await runCalculation();
  }

  useEffect(() => {
    if (!isFormValid) return;
    const timer = setTimeout(runCalculation, 500);
    return () => clearTimeout(timer);
  }, [form, runCalculation, isFormValid]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Drawer Calculator</h1>
        <p>Calculate drawer box dimensions for cabinet construction</p>
      </header>

      <main className="app-main">
        {fetchError && <div className="fetch-error">{fetchError}</div>}

        <section className="form-panel">
          <InputForm
            values={form}
            onChange={handleChange}
            onBlur={handleBlur}
            onSubmit={handleSubmit}
            loading={loading}
            assemblyMethods={assemblyMethods}
            fieldErrors={visibleFieldErrors}
            isFormValid={isFormValid}
          />
          <SpacingConfig
            values={form}
            defaults={defaults}
            onChange={handleChange}
            onReset={handleReset}
            open={spacingOpen}
            onToggle={() => setSpacingOpen((o) => !o)}
          />
        </section>

        <section className="results-panel">
          <ResultsDisplay result={result} warnings={warnings} errors={errors} />
        </section>

        {result && <DrawerDiagram result={result} />}
        {result && <ExportBar onDownloadJSON={handleDownloadJSON} />}
      </main>
    </div>
  );
}
