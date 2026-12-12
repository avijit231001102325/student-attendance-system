import { STATUSES } from '../utils/constants';

export function Select({ label, value, onChange, options, all, disabled }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {all && <option value="">{all}</option>}
        {options.map((option) => {
          const [v, text] = Array.isArray(option) ? option : [option, option];
          return (
            <option key={v} value={v}>
              {text}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export function StatCards({ items }) {
  return (
    <div className="cards">
      {items.map(([label, value]) => (
        <div className="card" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

export const formatPercent = (p) => (p === null ? '—' : `${p}%`);

export const statusItems = (summary) => STATUSES.map((s) => [s.label, summary[s.code]]);
