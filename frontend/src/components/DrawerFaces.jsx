import { fromMm, toMm } from '../utils/units';

export default function DrawerFaces({ faceConfig, onChange, open, onToggle, unit, faceTypes, defaultReveal }) {
  const revealDisplay = parseFloat(fromMm(faceConfig.reveal, unit).toFixed(unit === 'in' ? 4 : 2));
  const defaultRevealDisplay = parseFloat(fromMm(defaultReveal, unit).toFixed(unit === 'in' ? 4 : 2));
  const isModified = revealDisplay !== defaultRevealDisplay;

  return (
    <div className="drawer-faces">
      <button
        type="button"
        className={`toggle-btn${isModified ? ' toggle-btn--modified' : ''}`}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="drawer-faces-fields"
      >
        Drawer Faces {open ? '▲' : '▼'}
      </button>
      {open && (
        <div className="drawer-faces-fields" id="drawer-faces-fields">
          <div className="field-row">
            <label htmlFor="faceType">Face Type</label>
            <select
              id="faceType"
              value={faceConfig.type}
              onChange={e => onChange('type', e.target.value)}
            >
              {faceTypes.map(ft => (
                <option key={ft.id} value={ft.id}>{ft.name}</option>
              ))}
            </select>
          </div>
          <div className="field-row">
            <label
              htmlFor="reveal"
              className={isModified ? 'label--modified' : undefined}
            >
              Reveal ({unit})
            </label>
            <input
              id="reveal"
              type="number"
              min="0"
              step="0.1"
              value={revealDisplay}
              className={isModified ? 'input--modified' : undefined}
              onChange={e => onChange('reveal', e.target.value === '' ? 0 : toMm(Number(e.target.value), unit))}
            />
          </div>
        </div>
      )}
    </div>
  );
}
