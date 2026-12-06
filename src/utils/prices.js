/** A price older than this many days is shown as «قدیمی»: Iranian food prices move fast. */
export const STALE_AFTER_DAYS = 14;

const DAY = 86_400_000;

/** Whole days between an ISO date (YYYY-MM-DD) and `now` (ms); null when the date is invalid. */
export function priceAgeDays(isoDate, now) {
  const then = Date.parse(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(then)) return null;
  return Math.max(0, Math.floor((now - then) / DAY));
}

/** «امروز» / «دیروز» / «۳ روز پیش» / «۲ هفته پیش» / «۳ ماه پیش» */
export function describeAge(days, fmt = String) {
  if (days === null) return 'تاریخ نامشخص';
  if (days === 0) return 'امروز';
  if (days === 1) return 'دیروز';
  if (days < 14) return `${fmt(days)} روز پیش`;
  if (days < 60) return `${fmt(Math.round(days / 7))} هفته پیش`;
  return `${fmt(Math.round(days / 30))} ماه پیش`;
}

export const isStale = (days) => days === null || days > STALE_AFTER_DAYS;

/** Validates the saved override map: { [ingredientId]: { amount, packageQuantity?, recordedAt } }. */
export function isOverrideMap(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (o) =>
        o &&
        Number.isFinite(o.amount) && o.amount > 0 &&
        (o.packageQuantity === undefined || (Number.isFinite(o.packageQuantity) && o.packageQuantity > 0)) &&
        typeof o.recordedAt === 'string',
    )
  );
}

/**
 * Layer the user's own prices (from receipts) over the bundled ones. A user price wins,
 * is marked «verified» (the user saw it on a receipt) and carries its own date.
 */
export function applyPriceOverrides(ingredients, overrides) {
  if (!overrides || Object.keys(overrides).length === 0) return ingredients;
  return ingredients.map((ingredient) => {
    const o = overrides[ingredient.id];
    if (!o) return ingredient;
    return {
      ...ingredient,
      package: { ...ingredient.package, quantity: o.packageQuantity ?? ingredient.package.quantity },
      price: { amount: o.amount, recordedAt: o.recordedAt, source: 'ثبت‌شده توسط خودت', status: 'verified', confidence: 'high', custom: true },
    };
  });
}
