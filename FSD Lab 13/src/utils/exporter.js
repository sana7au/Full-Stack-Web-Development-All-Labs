import { toCsv } from './csv';

function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadCsv(name, columns, rows) {
  const blob = new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8;' });
  saveFile(blob, name + '.csv');
}

export function downloadJson(name, columns, rows) {
  const data = rows.map((r) => {
    const item = {};
    columns.forEach((c) => {
      item[c] = r[c];
    });
    return item;
  });
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  saveFile(blob, name + '.json');
}

// PDF libraries are heavy, so they load only when the button is clicked
export async function downloadPdf(name, columns, headings, rows) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Shifa Clinic - ' + name + ' report', 14, 16);
  doc.setFontSize(10);
  doc.text('Records: ' + rows.length, 14, 23);

  autoTable(doc, {
    startY: 28,
    head: [headings],
    body: rows.map((r) => columns.map((c) => String(r[c]))),
    headStyles: { fillColor: [15, 118, 110] },
    styles: { fontSize: 9 },
  });

  doc.save(name + '.pdf');
}
