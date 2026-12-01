import { useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { defaultStatus, formFields, idPrefix, idStart, singular } from '../data/columns';
import Field from './Field';

// One form for all sections. The fields come from formFields.
export default function AddForm({ section }) {
  const { state, dispatch } = useApp();
  const formRef = useRef(null);

  const onSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const data = new FormData(formRef.current);

      const numbers = state[section].map((r) => Number(r.id.replace(/\D/g, '')) || 0);
      const record = { id: idPrefix[section] + (Math.max(idStart[section], ...numbers) + 1) };

      formFields[section].forEach((f) => {
        const value = String(data.get(f.name)).trim();
        record[f.name] = f.type === 'number' ? Number(value) : value;
      });

      if (section === 'appointments') {
        const doctor = state.doctors.find((d) => d.name === record.doctor);
        record.department = doctor ? doctor.department : 'General Medicine';
      }

      record.status = defaultStatus[section];
      dispatch({ type: 'add', section, record });
      formRef.current.reset();
    },
    [state, section, dispatch]
  );

  return (
    <form ref={formRef} className="card form" onSubmit={onSubmit}>
      <h3>Add {singular[section]}</h3>
      {formFields[section].map((f) => (
        <Field
          key={f.name}
          label={f.label}
          name={f.name}
          type={f.type}
          options={f.from ? state[f.from].map((r) => r.name) : f.options}
        />
      ))}
      <button type="submit" className="primary">Add {singular[section]}</button>
    </form>
  );
}
