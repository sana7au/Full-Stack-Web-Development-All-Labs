import { useCallback } from 'react';
import { labels } from '../data/columns';
import { downloadCsv, downloadJson, downloadPdf } from '../utils/exporter';

// Exports exactly the rows it receives (the currently filtered rows)
export default function ExportButtons({ name, columns, rows }) {
  const onCsv = useCallback(() => downloadCsv(name, columns, rows), [name, columns, rows]);
  const onJson = useCallback(() => downloadJson(name, columns, rows), [name, columns, rows]);
  const onPdf = useCallback(
    () => downloadPdf(name, columns, columns.map((c) => labels[c]), rows),
    [name, columns, rows]
  );

  const empty = rows.length === 0;

  return (
    <span className="exports">
      <button className="accent" onClick={onCsv} disabled={empty}>Export CSV</button>
      <button className="accent" onClick={onJson} disabled={empty}>Export JSON</button>
      <button className="accent" onClick={onPdf} disabled={empty}>Export PDF</button>
    </span>
  );
}
