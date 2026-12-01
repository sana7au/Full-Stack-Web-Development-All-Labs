import { useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { labels } from '../data/columns';

export default function Details() {
  const { state, dispatch } = useApp();
  const selected = state.selected;

  const record = useMemo(() => {
    if (!selected) return null;
    return state[selected.section].find((r) => r.id === selected.id) || null;
  }, [state, selected]);

  const onClose = useCallback(() => dispatch({ type: 'select', item: null }), [dispatch]);

  if (!record) return null;

  return (
    <div className="card details">
      <h3>Details</h3>
      {Object.keys(record).map((key) => (
        <p key={key}>
          <b>{labels[key] || key}:</b> {record[key]}
        </p>
      ))}
      <button onClick={onClose}>Close</button>
    </div>
  );
}
