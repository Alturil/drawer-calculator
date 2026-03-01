import { useState, useEffect, useCallback } from 'react';
import InputForm from './components/InputForm';
import SpacingConfig from './components/SpacingConfig';
import ResultsDisplay from './components/ResultsDisplay';
import { fetchDefaults, fetchAssemblyMethods, calculate, fetchFaceTypes } from './services/api';
import './App.css';
import DrawerDiagram from './components/DrawerDiagram';
import ExportBar from './components/ExportBar';
import UnitToggle from './components/UnitToggle';
import DrawerHeights from './components/DrawerHeights';
import DrawerFaces from './components/DrawerFaces';
import { toMm, fromMm, fmtUnit, NUMERIC_FORM_KEYS } from './utils/units';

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
    drawerDepth: '',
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
  if (form.drawerDepth !== '' && (isNaN(Number(form.drawerDepth)) || Number(form.drawerDepth) <= 0)) {
    errors.drawerDepth = 'Must be a positive number';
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
  const [unit, setUnit] = useState('mm');
  const [copied, setCopied] = useState(false);
  const [drawerHeightSpecs, setDrawerHeightSpecs] = useState([]);
  const [drawerHeightsOpen, setDrawerHeightsOpen] = useState(false);
  const [faceConfig, setFaceConfig] = useState({ type: 'inset', reveal: 3 });
  const [drawerFacesOpen, setDrawerFacesOpen] = useState(false);
  const [faceTypes, setFaceTypes] = useState([]);

  const fieldErrors = validate(form);
  const isFormValid = Object.keys(fieldErrors).length === 0;

  const visibleFieldErrors = Object.fromEntries(
    Object.entries(fieldErrors).filter(([key]) => touched[key])
  );

  // Defaults converted to display unit for SpacingConfig comparison
  const displayDefaults = Object.fromEntries(
    Object.entries(defaults).map(([k, v]) =>
      typeof v === 'number' ? [k, parseFloat(fromMm(v, unit).toFixed(4))] : [k, v]
    )
  );

  useEffect(() => {
    Promise.all([fetchDefaults(), fetchAssemblyMethods(), fetchFaceTypes()])
      .then(([d, methods, types]) => {
        setDefaults(d);
        setForm(buildInitialForm(d));
        setAssemblyMethods(methods);
        setFaceTypes(types);
        setFaceConfig({ type: d.faceType || 'inset', reveal: d.reveal ?? 3 });
      })
      .catch(() =>
        setFetchError('Could not reach the backend. Make sure it is running on port 3001.')
      );
  }, []);

  useEffect(() => {
    const n = Number(form.numberOfDrawers);
    if (!Number.isInteger(n) || n <= 0) return;
    setDrawerHeightSpecs(prev => {
      if (prev.length === n) return prev;
      if (prev.length < n) {
        return [...prev, ...new Array(n - prev.length).fill({ value: '', mode: 'abs' })];
      }
      return prev.slice(0, n);
    });
  }, [form.numberOfDrawers]);

  function handleChange(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }));
  }

  function handleReset() {
    setForm(f => ({ ...f, ...displayDefaults }));
  }

  function handleDrawerHeightChange(index, field, value) {
    setDrawerHeightSpecs(prev =>
      prev.map((spec, i) => i === index ? { ...spec, [field]: value } : spec)
    );
  }

  function handleFaceConfigChange(field, value) {
    setFaceConfig(prev => ({ ...prev, [field]: value }));
  }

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
    setDrawerHeightSpecs(prev =>
      prev.map(spec => {
        if (spec.value === '' || spec.mode !== 'abs') return spec;
        const mmVal = toMm(Number(spec.value), unit);
        return { ...spec, value: parseFloat(fromMm(mmVal, newUnit).toFixed(newUnit === 'in' ? 4 : 2)) };
      })
    );
    setUnit(newUnit);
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

  async function handleCopyCutList() {
    if (!result) return;
    const n = result.verticalBreakdown.drawers.length;
    const sideLength = result.sidePieceLength != null
      ? `${fmtUnit(result.sidePieceLength, unit)} ${unit}`
      : 'N/A — depth not entered';
    const faceLines = (result.drawerFaces || []).length > 0
      ? Object.values(
          result.drawerFaces.reduce((acc, face) => {
            const key = `${face.faceWidth}|${face.faceHeight}`;
            if (!acc[key]) acc[key] = { faceWidth: face.faceWidth, faceHeight: face.faceHeight, count: 0 };
            acc[key].count++;
            return acc;
          }, {})
        ).map(g => `Face:         ${g.count} \u00d7 ${fmtUnit(g.faceWidth, unit)} \u00d7 ${fmtUnit(g.faceHeight, unit)} ${unit}`)
      : [];

    const text = [
      'Cut List',
      `Front piece:  ${n} \u00d7 ${fmtUnit(result.frontBackPieceLength, unit)} ${unit}`,
      `Back piece:   ${n} \u00d7 ${fmtUnit(result.frontBackPieceLength, unit)} ${unit}`,
      `Side piece:   ${n * 2} \u00d7 ${sideLength}`,
      ...faceLines,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const runCalculation = useCallback(async () => {
    setLoading(true);
    setResult(null);
    setWarnings([]);
    setErrors([]);
    try {
      const mmForm = { ...form };
      for (const key of NUMERIC_FORM_KEYS) {
        if (form[key] !== '' && !isNaN(Number(form[key]))) {
          mmForm[key] = toMm(Number(form[key]), unit);
        }
      }
      // drawerDepth is optional — omit if empty
      if (form.drawerDepth === '') delete mmForm.drawerDepth;
      const hasCustomHeights = drawerHeightSpecs.some(s => s.value !== '');
      if (hasCustomHeights) {
        mmForm.drawerHeights = drawerHeightSpecs.map(spec => {
          if (spec.value === '') return null;
          if (spec.mode === 'pct') return { value: Number(spec.value), unit: 'pct' };
          return { value: toMm(Number(spec.value), unit), unit: 'mm' };
        });
      }
      mmForm.faceConfig = { type: faceConfig.type, reveal: faceConfig.reveal };
      const data = await calculate(mmForm);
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
  }, [form, unit, drawerHeightSpecs, faceConfig]);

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
        <div />
        <div className="app-header-text">
          <h1>Drawer Calculator</h1>
          <p>Calculate drawer box dimensions for cabinet construction</p>
        </div>
        <UnitToggle unit={unit} onChange={handleUnitChange} />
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
            unit={unit}
          />
          <SpacingConfig
            values={form}
            defaults={displayDefaults}
            onChange={handleChange}
            onReset={handleReset}
            open={spacingOpen}
            onToggle={() => setSpacingOpen((o) => !o)}
            unit={unit}
          />
          {Number(form.numberOfDrawers) >= 1 && (
            <DrawerHeights
              numberOfDrawers={Number(form.numberOfDrawers)}
              specs={drawerHeightSpecs}
              onChange={handleDrawerHeightChange}
              open={drawerHeightsOpen}
              onToggle={() => setDrawerHeightsOpen(o => !o)}
              unit={unit}
              result={result}
            />
          )}
          {faceTypes.length > 0 && (
            <DrawerFaces
              faceConfig={faceConfig}
              onChange={handleFaceConfigChange}
              open={drawerFacesOpen}
              onToggle={() => setDrawerFacesOpen(o => !o)}
              unit={unit}
              faceTypes={faceTypes}
              defaultReveal={defaults.reveal ?? 3}
            />
          )}
        </section>

        <section className="results-panel">
          <ResultsDisplay result={result} warnings={warnings} errors={errors} unit={unit} />
        </section>

        {result && <DrawerDiagram result={result} unit={unit} />}
        {result && <ExportBar onDownloadJSON={handleDownloadJSON} onCopyCutList={handleCopyCutList} copied={copied} />}
      </main>
    </div>
  );
}
