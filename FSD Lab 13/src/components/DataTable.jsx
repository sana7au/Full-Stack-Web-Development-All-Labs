import { memo, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { labels, statusOptions } from '../data/columns';

// memo + useCallback handlers: a row only re-renders when its own data changes
const Row = memo(function Row({ row, columns, section, onView, onStatus, onRemove }) {
  return (
    <tr>
      {columns.map((c) =>
        c === 'status' ? (
          <td key={c}>
            <span className={'badge s-' + row.status.replace(/\s/g, '')}>{row.status}</span>
          </td>
        ) : (
          <td key={c}>{row[c]}</td>
        )
      )}
      <td className="actions">
        <select value={row.status} onChange={(e) => onStatus(section, row.id, e.target.value)}>
          {statusOptions[section].map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <button onClick={() => onView(section, row.id)}>View</button>
        <button className="danger" onClick={() => onRemove(section, row.id)}>Delete</button>
      </td>
    </tr>
  );
});

export default function DataTable({ section, columns, rows }) {
  const { dispatch } = useApp();

  const onView = useCallback((s, id) => dispatch({ type: 'select', item: { section: s, id } }), [dispatch]);
  const onStatus = useCallback(
    (s, id, status) => dispatch({ type: 'setStatus', section: s, id, status }),
    [dispatch]
  );
  const onRemove = useCallback((s, id) => dispatch({ type: 'remove', section: s, id }), [dispatch]);

  if (rows.length === 0) return <p className="empty">No records found</p>;

  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{labels[c]}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <Row
              key={row.id}
              row={row}
              columns={columns}
              section={section}
              onView={onView}
              onStatus={onStatus}
              onRemove={onRemove}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
