// Number formatting for Keel. Money is USD. Negative values always use a real minus sign (U+2212).

export const MINUS = "−";

/** Swap ASCII hyphen-minus for a real minus sign. */
const withMinus = (s: string) => s.replace(/-/g, MINUS);

const usdFull = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdShort = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumSignificantDigits: 3,
});
const plain = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** $43,700 */
export const usd = (n: number): string => withMinus(usdFull.format(n));

/** $2.84M, $612K, $43.7K, $950 */
export const usdCompact = (n: number): string => withMinus(usdShort.format(n));

/** 2,418 */
export const num = (n: number): string => withMinus(plain.format(n));

/**
 * A value that is already a percentage: pct(31.2) → "31.2%", pct(118) → "118%".
 * `digits` is the most fraction digits shown (trailing zeros are dropped).
 */
export const pct = (value: number, digits = 1): string =>
  withMinus(new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value)) + "%";

/** pct of a fraction: ratio(0.312) → "31.2%" */
export const ratio = (fraction: number, digits = 1): string => pct(fraction * 100, digits);

type DeltaUnit = "%" | "×" | "pts" | "days" | "";

/**
 * Signed change with a real minus sign.
 * delta(12.4) → "+12.4%" · delta(-3, { unit: "pts" }) → "−3 pts" · delta(-0.3, { unit: "×" }) → "−0.3×" · delta(0) → "0%"
 */
export const delta = (value: number, { unit = "%", digits = 1 }: { unit?: DeltaUnit; digits?: number } = {}): string => {
  const abs = new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(Math.abs(value));
  const sign = value > 0 ? "+" : value < 0 ? MINUS : "";
  const suffix = unit === "%" || unit === "×" ? unit : unit ? ` ${unit}` : "";
  return `${sign}${abs}${suffix}`;
};

/** Signed compact money change: +$48K / −$12K */
export const usdDelta = (value: number): string => {
  const sign = value > 0 ? "+" : value < 0 ? MINUS : "";
  return sign + usdShort.format(Math.abs(value));
};
