export default function InputForm({ values, onChange, onBlur, onSubmit, loading, assemblyMethods = [], fieldErrors = {}, isFormValid = true, unit = 'mm' }) {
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
          <label htmlFor="cavityWidth">Width ({unit})</label>
          <div>
            <input
              id="cavityWidth"
              name="cavityWidth"
              type="number"
              min="1"
              step="0.1"
              value={values.cavityWidth}
              onChange={handleChange}
              onBlur={() => onBlur('cavityWidth')}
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
          <label htmlFor="cavityHeight">Height ({unit})</label>
          <div>
            <input
              id="cavityHeight"
              name="cavityHeight"
              type="number"
              min="1"
              step="0.1"
              value={values.cavityHeight}
              onChange={handleChange}
              onBlur={() => onBlur('cavityHeight')}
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
              onBlur={() => onBlur('numberOfDrawers')}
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
        <div className="field-row">
          <label htmlFor="drawerDepth">Drawer Depth ({unit})</label>
          <div>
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
        </div>
      </div>

      <button type="submit" className="calculate-btn" disabled={loading || !isFormValid}>
        {loading ? 'Calculating…' : 'Calculate'}
      </button>
    </form>
  );
}
