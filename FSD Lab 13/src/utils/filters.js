// Used by the pages and by export, so both always see the same filtered records
export function filterRecords(list, search, status) {
  const q = search.trim().toLowerCase();
  return list.filter(
    (r) =>
      (status === 'All' || r.status === status) &&
      (q === '' || Object.values(r).join(' ').toLowerCase().includes(q))
  );
}
