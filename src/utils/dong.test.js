import { describe, it, expect } from 'vitest';
import { perPerson, splitDong, parseAmount } from './dong.js';

describe('perPerson', () => {
  it('rounds the equal share up to 1000 toman', () => {
    expect(perPerson(100000, 3)).toBe(34000);
    expect(perPerson(90000, 3)).toBe(30000);
  });
  it('is 0 for empty totals or nobody to split between', () => {
    expect(perPerson(0, 2)).toBe(0);
    expect(perPerson(50000, 0)).toBe(0);
  });
});

describe('splitDong', () => {
  it('shares always add up to exactly the total', () => {
    const r = splitDong({ total: 100000, people: ['من', 'علی', 'سارا'], payer: 0 });
    expect(r.owes).toEqual([0, 34000, 34000]);
    expect(r.shares.reduce((a, b) => a + b, 0)).toBe(100000);
    expect(r.shares[0]).toBe(32000);
  });
  it('works when someone else paid', () => {
    const r = splitDong({ total: 60000, people: ['من', 'علی'], payer: 1 });
    expect(r.owes).toEqual([30000, 0]);
  });
  it('handles one person and invalid payer', () => {
    expect(splitDong({ total: 50000, people: ['من'], payer: 0 }).shares).toEqual([50000]);
    expect(splitDong({ total: 50000, people: ['من', 'علی'], payer: 9 }).payerIndex).toBe(0);
    expect(splitDong({ total: 0, people: ['من'] }).shares).toEqual([0]);
  });
});

describe('parseAmount', () => {
  it('reads Persian digits and thousands separators', () => {
    expect(parseAmount('۱۲۰٬۰۰۰')).toBe(120000);
    expect(parseAmount('45,000')).toBe(45000);
  });
  it('rejects junk, zero and negatives', () => {
    expect(parseAmount('abc')).toBe(null);
    expect(parseAmount('0')).toBe(null);
    expect(parseAmount('-5')).toBe(null);
    expect(parseAmount('')).toBe(null);
  });
});
