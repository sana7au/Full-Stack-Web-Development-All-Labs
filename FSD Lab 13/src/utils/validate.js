import { columns, statusOptions } from '../data/columns';

// number fields and their allowed range for each section
const numberRules = {
  patients: { age: [0, 120] },
  doctors: { experience: [0, 60] },
  appointments: { fee: [0, 1000000] },
};

// Checks every imported row. Only valid rows are returned in "good".
export function validateRows(section, rows, existingIds) {
  const good = [];
  const errors = [];

  if (!Array.isArray(rows) || rows.length === 0) {
    return { good, errors: ['The file has no records.'] };
  }

  const seen = new Set(existingIds);
  const required = columns[section];

  rows.forEach((raw, index) => {
    const n = index + 1;
    const row = {};
    required.forEach((key) => {
      const value = raw && raw[key] !== undefined && raw[key] !== null ? raw[key] : '';
      row[key] = String(value).trim();
    });

    const missing = required.filter((key) => row[key] === '');
    if (missing.length > 0) {
      errors.push(`Row ${n}: missing ${missing.join(', ')}`);
      return;
    }

    if (!statusOptions[section].includes(row.status)) {
      errors.push(`Row ${n}: invalid status "${row.status}"`);
      return;
    }

    const rules = numberRules[section];
    for (const key of Object.keys(rules)) {
      const num = Number(row[key]);
      if (Number.isNaN(num) || num < rules[key][0] || num > rules[key][1]) {
        errors.push(`Row ${n}: invalid ${key} "${row[key]}"`);
        return;
      }
      row[key] = num;
    }

    if (section === 'appointments' && (!/^\d{4}-\d{2}-\d{2}$/.test(row.date) || Number.isNaN(Date.parse(row.date)))) {
      errors.push(`Row ${n}: date must look like 2026-12-01`);
      return;
    }

    if (seen.has(row.id)) {
      errors.push(`Row ${n}: duplicate id ${row.id}`);
      return;
    }

    seen.add(row.id);
    good.push(row);
  });

  return { good, errors };
}
