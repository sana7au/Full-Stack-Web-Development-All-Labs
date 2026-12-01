import { useCallback, useId, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { columns as allColumns, titles } from '../data/columns';
import { filterRecords } from '../utils/filters';
import { parseCsv } from '../utils/csv';
import { validateRows } from '../utils/validate';
import ExportButtons from '../components/ExportButtons';

export default function ImportExport() {
  const { state, dispatch } = useApp();
  const fileRef = useRef(null);
  const selectId = useId();
  const fileId = useId();

  const section = state.importType;
  const list = state[section];
  const search = state.search[section];
  const status = state.filter[section];
  const columns = allColumns[section];

  // export uses the same search and filter as the section page
  const rows = useMemo(() => filterRecords(list, search, status), [list, search, status]);

  const onType = useCallback((e) => dispatch({ type: 'importType', value: e.target.value }), [dispatch]);

  const onFile = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const name = file.name.toLowerCase();
      const isJson = name.endsWith('.json');
      const isCsv = name.endsWith('.csv');
      const fail = (message) =>
        dispatch({ type: 'importResult', result: { added: 0, errors: [message] } });

      if (!isJson && !isCsv) {
        fail('Only .csv and .json files are supported.');
        fileRef.current.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = String(reader.result).replace(/^\uFEFF/, '');
          const data = isJson ? JSON.parse(text) : parseCsv(text);
          const result = validateRows(section, data, list.map((r) => r.id));
          dispatch({ type: 'import', section, rows: result.good, errors: result.errors });
        } catch (err) {
          fail('Could not read the file: ' + err.message);
        }
        fileRef.current.value = '';
      };
      reader.onerror = () => fail('Could not read the file.');
      reader.readAsText(file);
    },
    [list, section, dispatch]
  );

  const result = state.importResult;

  return (
    <div>
      <h2>Import / Export</h2>

      <div className="card">
        <label htmlFor={selectId}>Dataset: </label>
        <select id={selectId} value={section} onChange={onType}>
          {Object.keys(titles).map((key) => (
            <option key={key} value={key}>
              {titles[key]}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <h3>Import Data</h3>
        <p>
          Required columns: <code>{columns.join(', ')}</code>
        </p>
        <label htmlFor={fileId}>Choose a CSV or JSON file: </label>
        <input id={fileId} ref={fileRef} type="file" accept=".csv,.json" onChange={onFile} />

        {result && (
          <div className="result">
            <p>
              Records imported: <b>{result.added}</b>
            </p>
            {result.errors.length > 0 && (
              <>
                <p>
                  Records skipped: <b>{result.errors.length}</b>
                </p>
                <ul className="errors">
                  {result.errors.slice(0, 20).map((msg, i) => (
                    <li key={i}>{msg}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Export Data</h3>
        <p>Exports use the current search and status filter of the selected dataset.</p>
        <p className="count">Records: {rows.length}</p>
        <ExportButtons name={section} columns={columns} rows={rows} />
      </div>
    </div>
  );
}
