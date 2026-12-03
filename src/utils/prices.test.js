import { describe, it, expect } from 'vitest';
import { applyPriceOverrides, describeAge, isOverrideMap, isStale, priceAgeDays } from './prices.js';

const NOW = Date.parse('2026-12-03T10:00:00Z');
const ing = (id, amount) => ({ id, package: { quantity: 1000, unit: 'g' }, price: { amount, recordedAt: '2026-11-01', status: 'sample' } });

describe('price age', () => {
  it('counts whole days and flags old prices', () => {
    expect(priceAgeDays('2026-12-03', NOW)).toBe(0);
    expect(priceAgeDays('2026-11-01', NOW)).toBe(32);
    expect(priceAgeDays('nope', NOW)).toBe(null);
    expect(isStale(32)).toBe(true);
    expect(isStale(3)).toBe(false);
    expect(isStale(null)).toBe(true);
  });
  it('describes age in plain Persian', () => {
    expect(describeAge(0)).toBe('امروز');
    expect(describeAge(1)).toBe('دیروز');
    expect(describeAge(5)).toBe('5 روز پیش');
    expect(describeAge(21)).toBe('3 هفته پیش');
    expect(describeAge(95)).toBe('3 ماه پیش');
  });
});

describe('applyPriceOverrides', () => {
  it('replaces price, date and pack size only for overridden items', () => {
    const out = applyPriceOverrides([ing('rice', 100), ing('oil', 50)], { rice: { amount: 700, packageQuantity: 900, recordedAt: '2026-12-03' } });
    expect(out[0].price).toMatchObject({ amount: 700, recordedAt: '2026-12-03', status: 'verified', custom: true });
    expect(out[0].package.quantity).toBe(900);
    expect(out[1].price.amount).toBe(50);
  });
  it('returns the same list when nothing is overridden', () => {
    const list = [ing('rice', 100)];
    expect(applyPriceOverrides(list, {})).toBe(list);
  });
  it('validates the saved map', () => {
    expect(isOverrideMap({ rice: { amount: 5, recordedAt: '2026-12-03' } })).toBe(true);
    expect(isOverrideMap({ rice: { amount: -5, recordedAt: '2026-12-03' } })).toBe(false);
    expect(isOverrideMap([])).toBe(false);
    expect(isOverrideMap(null)).toBe(false);
  });
});
