/** Public IDs: exactly 4 decimal digits, range 1000–9999 (per collection). */

const FOUR_DIGIT_RE = /^\d{4}$/;
export const MIN_FOUR_DIGIT_ID = 1000;
export const MAX_FOUR_DIGIT_ID = 9999;

export function parseFourDigitId(s: string): number | null {
  const t = s.trim();
  if (!FOUR_DIGIT_RE.test(t)) return null;
  const n = parseInt(t, 10);
  if (n < MIN_FOUR_DIGIT_ID || n > MAX_FOUR_DIGIT_ID) return null;
  return n;
}

/** Display helper (e.g. already 4 chars for 1000–9999). */
export function formatFourDigitId(n: number): string {
  return String(n).padStart(4, "0");
}
