import { useId } from 'react';

// useId: every Field gets its own id, so each label points to its own input
export default function Field({ label, name, type = 'text', options }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select id={id} name={name}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input id={id} name={name} type={type} min={type === 'number' ? 0 : undefined} required />
      )}
    </div>
  );
}
