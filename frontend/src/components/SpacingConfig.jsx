function getFields(unit) {
  return [
    { name: 'bottomSpacing',      label: `Bottom Spacing (${unit})` },
    { name: 'topSpacing',         label: `Top Spacing (${unit})` },
    { name: 'drawerSpacing',      label: `Spacing Between Drawers (${unit})` },
    { name: 'slideSpacing',       label: `Slide Spacing per Side (${unit})` },
    { name: 'sidePanelThickness', label: `Side Panel Thickness (${unit})` },
  ];
}

export default function SpacingConfig({ values, defaults, onChange, onReset, open, onToggle, unit = 'mm' }) {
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
          {getFields(unit).map(({ name, label }) => {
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
