import type { Application, ApplicationInput } from './types';

const FIELDS = [
  'companyName',
  'jobTitle',
  'jobUrl',
  'location',
  'workType',
  'employmentType',
  'salaryMin',
  'salaryMax',
  'currency',
  'status',
  'appliedDate',
  'followUpDate',
  'contactName',
  'contactEmail',
  'contactPhone',
  'contactLinkedIn',
  'notes',
  'jobDescription',
] as const;

function escapeCell(value: unknown): string {
  if (value == null) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function parseRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < csv.length; i += 1) {
    const char = csv[i];
    if (quoted) {
      if (char === '"' && csv[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (quoted) throw new Error('CSV contains an unclosed quoted value.');
  if (cell || row.length) {
    row.push(cell.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows.filter((values) => values.some((value) => value.trim() !== ''));
}

export function applicationsToCsv(applications: Application[]): string {
  const lines = [FIELDS.join(',')];
  for (const application of applications) {
    lines.push(FIELDS.map((field) => escapeCell(application[field])).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

export function csvToApplicationInputs(csv: string): ApplicationInput[] {
  const rows = parseRows(csv);
  if (rows.length === 0) throw new Error('CSV file is empty.');

  const headers = rows[0].map((header) => header.trim());
  for (const required of ['companyName', 'jobTitle']) {
    if (!headers.includes(required)) {
      throw new Error(`CSV is missing the ${required} column.`);
    }
  }

  return rows.slice(1).map((values, rowIndex) => {
    const source = Object.fromEntries(
      headers.map((header, index) => [header, values[index]?.trim() ?? '']),
    );
    if (!source.companyName || !source.jobTitle) {
      throw new Error(`Row ${rowIndex + 2} requires companyName and jobTitle.`);
    }

    const input: ApplicationInput = {
      companyName: source.companyName,
      jobTitle: source.jobTitle,
      status: source.status || 'SAVED',
    };
    for (const field of FIELDS) {
      const value = source[field];
      if (!value || ['companyName', 'jobTitle', 'status'].includes(field)) continue;
      if (field === 'salaryMin' || field === 'salaryMax') {
        const number = Number(value);
        if (!Number.isInteger(number)) {
          throw new Error(`Row ${rowIndex + 2} has an invalid ${field}.`);
        }
        input[field] = number;
      } else {
        input[field] = value;
      }
    }
    return input;
  });
}
