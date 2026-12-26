import type { Language } from '../shared/format.ts';
import type { Transaction } from './api.ts';

const pad = (value: number) => String(value).padStart(2, '0');

function localDate(iso: string): string {
  const date = new Date(iso);
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * A spreadsheet set to Danish expects a decimal comma, and so a semicolon between the columns.
 * One set to English expects a decimal point and a comma.
 */
export function toCsv(
  language: Language,
  header: string[],
  transactions: Transaction[],
  texts: (transaction: Transaction) => [type: string, stock: string],
): string {
  const separator = language === 'da' ? ';' : ',';
  const amount = (cents: number) => (cents / 100).toFixed(2).replace('.', language === 'da' ? ',' : '.');
  const quote = (cell: string) =>
    cell.includes(separator) || /["\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
  const rows = transactions.map((item) => [
    localDate(item.createdAt),
    ...texts(item),
    item.symbol,
    String(item.quantity),
    amount(item.priceCents),
    amount(item.totalCents),
  ]);
  return [header, ...rows].map((row) => row.map(quote).join(separator)).join('\r\n');
}

export function downloadCsv(name: string, csv: string): void {
  // The mark at the start tells Excel that the file is UTF-8. Without it, "ø" is garbled.
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
