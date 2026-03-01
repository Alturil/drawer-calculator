import { fmtUnit } from '../utils/units';

export default function DrawerHeights({ numberOfDrawers, specs, onChange, open, onToggle, unit, result }) {
  const hasAnySpec = specs.some(s => s.value !== '');

  function getAutoHeight() {
    if (!result) return null;
    const firstAutoIdx = specs.findIndex(s => s.value === '');
    if (firstAutoIdx === -1) return null;
    return result.verticalBreakdown.drawers[firstAutoIdx]?.height ?? null;
  }

  const autoHeight = getAutoHeight();

  return (
    <div className="drawer-heights">
      <button
        type="button"
        className={`toggle-btn${hasAnySpec ? ' toggle-btn--modified' : ''}`}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="drawer-heights-fields"
      >
        Drawer Heights {open ? '▲' : '▼'}
      </button>
      {open && (
        <div className="drawer-heights-fields" id="drawer-heights-fields">
          <table className="heights-table">
            <thead>
              <tr>
                <th>Drawer</th>
                <th>Height</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {specs.map((spec, i) => (
                <tr key={i}>
                  <td>Drawer {i + 1}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={spec.value}
                      placeholder="auto"
                      onChange={e => onChange(i, 'value', e.target.value)}
                    />
                  </td>
                  <td>
                    <select value={spec.mode} onChange={e => onChange(i, 'mode', e.target.value)}>
                      <option value="abs">{unit}</option>
                      <option value="pct">%</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {autoHeight != null && (
            <p className="auto-height-note">
              Auto drawers: {fmtUnit(autoHeight, unit)} {unit} each
            </p>
          )}
        </div>
      )}
    </div>
  );
}
