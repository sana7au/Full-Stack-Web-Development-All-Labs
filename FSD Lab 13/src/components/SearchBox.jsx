import { useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';

// Debounced search: the filter updates 400ms after the user stops typing.
// useRef holds the timer and the input element.
export default function SearchBox({ section }) {
  const { state, dispatch } = useApp();
  const timer = useRef(null);
  const box = useRef(null);

  const onChange = useCallback(
    (e) => {
      const value = e.target.value;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => dispatch({ type: 'search', section, value }), 400);
    },
    [dispatch, section]
  );

  const onClear = useCallback(() => {
    clearTimeout(timer.current);
    box.current.value = '';
    dispatch({ type: 'search', section, value: '' });
    box.current.focus();
  }, [dispatch, section]);

  return (
    <span className="searchbox">
      <input ref={box} defaultValue={state.search[section]} placeholder="Search..." onChange={onChange} />
      <button onClick={onClear}>Clear</button>
    </span>
  );
}
