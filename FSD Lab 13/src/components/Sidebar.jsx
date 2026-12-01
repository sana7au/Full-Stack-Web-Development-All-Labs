import { useCallback } from 'react';
import { useApp } from '../context/AppContext';

const menu = [
  { page: 'dashboard', label: 'Dashboard' },
  { page: 'patients', label: 'Patients' },
  { page: 'doctors', label: 'Doctors' },
  { page: 'appointments', label: 'Appointments' },
  { page: 'charts', label: 'Charts' },
  { page: 'importExport', label: 'Import / Export' },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();

  const goTo = useCallback((page) => dispatch({ type: 'page', page }), [dispatch]);

  return (
    <nav className="sidebar">
      <div className="brand">
        <h1>Shifa</h1>
        <span>Clinic Admin</span>
      </div>
      {menu.map((item) => (
        <button
          key={item.page}
          className={state.page === item.page ? 'menu active' : 'menu'}
          onClick={() => goTo(item.page)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
