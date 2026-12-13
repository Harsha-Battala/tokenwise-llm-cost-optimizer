/**
 * Number formatting for the report.
 *
 * Money is always US dollars, because every rate in the price table is quoted
 * in dollars per million tokens. Small amounts keep their cents so a $3.40
 * saving does not render as "$3".
 */

const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const cents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(value: number): string {
  if (!Number.isFinite(value)) return "$0";
  return Math.abs(value) < 10 ? cents.format(value) : whole.format(value);
}

/** Share of a total, as a whole percentage. Never divides by zero. */
export function share(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function count(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
