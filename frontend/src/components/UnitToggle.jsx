export default function UnitToggle({ unit, onChange }) {
  return (
    <div className="unit-toggle" role="group" aria-label="Unit system">
      <button
        type="button"
        className={`unit-btn${unit === 'mm' ? ' unit-btn--active' : ''}`}
        onClick={() => onChange('mm')}
        aria-pressed={unit === 'mm'}
      >
        mm
      </button>
      <button
        type="button"
        className={`unit-btn${unit === 'in' ? ' unit-btn--active' : ''}`}
        onClick={() => onChange('in')}
        aria-pressed={unit === 'in'}
      >
        in
      </button>
    </div>
  );
}
