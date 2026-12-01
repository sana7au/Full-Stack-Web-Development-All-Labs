import { createContext, useContext, useMemo, useReducer } from 'react';
import { patients, doctors, appointments } from '../data/sampleData';

// useContext: shared app data for every page
export const AppContext = createContext(null);

const initialState = {
  page: 'dashboard',
  patients,
  doctors,
  appointments,
  search: { patients: '', doctors: '', appointments: '' },
  filter: { patients: 'All', doctors: 'All', appointments: 'All' },
  selected: null, // { section, id }
  importType: 'appointments',
  importResult: null,
};

// useReducer: all update rules live in one function
function reducer(state, action) {
  switch (action.type) {
    case 'page':
      return { ...state, page: action.page, selected: null };
    case 'search':
      return { ...state, search: { ...state.search, [action.section]: action.value } };
    case 'filter':
      return { ...state, filter: { ...state.filter, [action.section]: action.value } };
    case 'select':
      return { ...state, selected: action.item };
    case 'setStatus':
      return {
        ...state,
        [action.section]: state[action.section].map((r) =>
          r.id === action.id ? { ...r, status: action.status } : r
        ),
      };
    case 'remove':
      return {
        ...state,
        selected: null,
        [action.section]: state[action.section].filter((r) => r.id !== action.id),
      };
    case 'add':
      return { ...state, [action.section]: [action.record, ...state[action.section]] };
    case 'import':
      return {
        ...state,
        [action.section]: [...state[action.section], ...action.rows],
        importResult: { added: action.rows.length, errors: action.errors },
      };
    case 'importResult':
      return { ...state, importResult: action.result };
    case 'importType':
      return { ...state, importType: action.value, importResult: null };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
