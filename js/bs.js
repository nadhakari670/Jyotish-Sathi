// Bikram Sambat <-> Gregorian. Anchor: 1 Baisakh 2000 BS = 14 April 1943.
import { BS_START, BS_MONTHS } from '../vendor/bs-data.js';
const EPOCH = Date.UTC(1943, 3, 14);
export const BS_END = BS_START + BS_MONTHS.length - 1;
export { BS_START };
export const bsMonthDays = (y, m) => BS_MONTHS[y - BS_START]?.[m - 1] ?? 30;
export function bsToAd(y, m, d) {
  if (y < BS_START || y > BS_END || d > bsMonthDays(y, m)) return null;
  let days = d - 1;
  for (let i = BS_START; i < y; i++) days += BS_MONTHS[i - BS_START].reduce((a, b) => a + b, 0);
  for (let i = 1; i < m; i++) days += bsMonthDays(y, i);
  const t = new Date(EPOCH + days * 864e5);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
export function adToBs(y, m, d) {
  let days = Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 864e5);
  if (days < 0) return null;
  for (let i = 0; i < BS_MONTHS.length; i++)
    for (let j = 0; j < 12; j++) {
      if (days < BS_MONTHS[i][j]) return { y: BS_START + i, m: j + 1, d: days + 1 };
      days -= BS_MONTHS[i][j];
    }
  return null;
}
