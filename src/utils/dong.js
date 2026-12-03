/** Shares are rounded UP to this step (toman) so what people pay always covers the bill. */
export const DONG_ROUND = 1000;

/** Equal share of a total, rounded up to `round`; 0 when there is nobody to split between. */
export function perPerson(total, people, round = DONG_ROUND) {
  if (!Number.isFinite(total) || total <= 0 || !Number.isInteger(people) || people < 1) return 0;
  return Math.ceil(total / people / round) * round;
}

/**
 * «دنگ»: split one bill between flatmates.
 * Everyone except the payer owes the rounded-up equal share; the payer's own share is
 * whatever is left, so the shares always add up to exactly `total` (never more).
 * `owes[i]` is what person i must pay the payer (0 for the payer).
 */
export function splitDong({ total, people, payer = 0, round = DONG_ROUND }) {
  const n = people.length;
  if (n === 0 || !Number.isFinite(total) || total <= 0) return { share: 0, shares: people.map(() => 0), owes: people.map(() => 0) };
  const payerIndex = payer >= 0 && payer < n ? payer : 0;
  const base = perPerson(total, n, round);
  const others = n - 1;
  const payerShare = Math.max(0, Math.round(total) - base * others);
  const shares = people.map((_, i) => (i === payerIndex ? payerShare : base));
  const owes = people.map((_, i) => (i === payerIndex ? 0 : base));
  return { share: base, shares, owes, payerIndex };
}

/** Read a typed amount: accepts Persian/Arabic digits and separators; returns a positive number or null. */
export function parseAmount(text) {
  const latin = String(text ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[٬,،\s]/g, '');
  if (!/^\d+(\.\d+)?$/.test(latin)) return null;
  const n = Number(latin);
  return n > 0 ? n : null;
}
