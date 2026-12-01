import { useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { columns as allColumns, statusOptions, titles } from '../data/columns';
import { filterRecords } from '../utils/filters';
import AddForm from './AddForm';
import SearchBox from './SearchBox';
import DataTable from './DataTable';
import ExportButtons from './ExportButtons';
import Details from './Details';

// One reusable page used by Patients, Doctors and Appointments
export default function ManagePage({ section }) {
  const { state, dispatch } = useApp();
  const list = state[section];
  const search = state.search[section];
  const status = state.filter[section];
  const columns = allColumns[section];

  // useMemo: filter again only when the list, search text or status changes
  const rows = useMemo(() => filterRecords(list, search, status), [list, search, status]);

  const onFilter = useCallback(
    (e) => dispatch({ type: 'filter', section, value: e.target.value }),
    [dispatch, section]
  );

  return (
    <div>
      <h2>{titles[section]}</h2>
      <AddForm section={section} />
      <div className="toolbar">
        <SearchBox section={section} />
        <select value={status} onChange={onFilter}>
          <option value="All">All statuses</option>
          {statusOptions[section].map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ExportButtons name={section} columns={columns} rows={rows} />
      </div>
      <p className="count">Records: {rows.length}</p>
      <DataTable section={section} columns={columns} rows={rows} />
      <Details />
    </div>
  );
}
