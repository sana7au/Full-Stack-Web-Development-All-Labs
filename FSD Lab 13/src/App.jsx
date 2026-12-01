import { lazy, Suspense } from 'react';
import { useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';

// Code splitting + lazy loading: each page is a separate bundle loaded when opened
const pages = {
  dashboard: lazy(() => import('./pages/Dashboard')),
  patients: lazy(() => import('./pages/Patients')),
  doctors: lazy(() => import('./pages/Doctors')),
  appointments: lazy(() => import('./pages/Appointments')),
  charts: lazy(() => import('./pages/Charts')),
  importExport: lazy(() => import('./pages/ImportExport')),
};

export default function App() {
  const { state } = useApp();
  const Page = pages[state.page];

  return (
    <div className="app">
      <Sidebar />
      <main>
        <Suspense fallback={<p>Loading...</p>}>
          <Page />
        </Suspense>
      </main>
    </div>
  );
}
