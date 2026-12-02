import { describe, it, expect } from 'vitest';
import { buildShoppingList, describeItem, formatBaseAmount, shoppingListToText } from './shopping.js';

const price = (amount) => ({ amount, recordedAt: '2026-11-01', source: 'نمونه', status: 'sample', confidence: 'low' });
const ingredientsById = {
  onion: { id: 'onion', name: 'پیاز', baseUnit: 'g', unitFactors: { piece: 150 }, package: { quantity: 1000, unit: 'g' }, price: price(30000) },
  eggs: { id: 'eggs', name: 'تخم‌مرغ', baseUnit: 'piece', unitFactors: {}, package: { quantity: 30, unit: 'piece' }, price: price(270000) },
  salt: { id: 'salt', name: 'نمک', baseUnit: 'g', unitFactors: { tsp: 6 }, package: { quantity: 1000, unit: 'g' }, price: price(15000) },
  odd: { id: 'odd', name: 'چیز عجیب', baseUnit: 'g', unitFactors: {}, package: { quantity: 100, unit: 'g' }, price: price(10000) },
};
const entry = (ingredientId, quantity, unit, extra = {}) => ({ ingredientId, quantity, unit, scaling: { rule: 'linear' }, optional: false, ...extra });
const recipe = (slug, ingredients, defaultServings = 2) => ({ slug, title: slug, ingredients, defaultServings });
const recipesBySlug = {
  a: recipe('a', [entry('onion', 2, 'piece'), entry('eggs', 4, 'piece'), entry('salt', 0, 'to_taste', { quantity: 1 })]),
  b: recipe('b', [entry('onion', 3, 'piece'), entry('odd', 1, 'cup'), entry('salt', 1, 'tsp', { optional: true })]),
};

describe('buildShoppingList', () => {
  it('merges the same ingredient across recipes and shares packs', () => {
    const list = buildShoppingList({ selections: [{ slug: 'a', servings: 2 }, { slug: 'b', servings: 2 }], recipesBySlug, ingredientsById });
    const onion = list.items.find((i) => i.id === 'onion');
    expect(onion.base).toBe(750); // 5 pieces × 150 g
    expect(onion.packs).toBe(1);
    expect(onion.usedBy).toEqual(['a', 'b']);
    // separately: 1 pack each = 60000; together: 1 pack = 30000 → saves one onion pack
    expect(list.savings).toBeGreaterThanOrEqual(30000);
    expect(list.purchaseTotal).toBeLessThan(list.separateTotal);
  });

  it('scales by the chosen servings per recipe', () => {
    const list = buildShoppingList({ selections: [{ slug: 'a', servings: 4 }], recipesBySlug, ingredientsById });
    expect(list.items.find((i) => i.id === 'eggs').base).toBe(8);
  });

  it('leaves items at home out of the total but still lists them', () => {
    const list = buildShoppingList({ selections: [{ slug: 'a', servings: 2 }], recipesBySlug, ingredientsById, atHomeIds: new Set(['onion']) });
    expect(list.items.find((i) => i.id === 'onion').atHome).toBe(true);
    expect(list.purchaseTotal).toBe(270000); // eggs only
  });

  it('keeps unconvertible quantities as manual lines and skips optional ingredients', () => {
    const list = buildShoppingList({ selections: [{ slug: 'b', servings: 2 }], recipesBySlug, ingredientsById });
    const odd = list.items.find((i) => i.id === 'odd');
    expect(odd.packs).toBe(0);
    expect(odd.manual).toEqual([{ quantity: 1, unit: 'cup' }]);
    expect(list.items.find((i) => i.id === 'salt')).toBeUndefined();
  });

  it('flags to-taste ingredients and ignores unknown recipes', () => {
    const list = buildShoppingList({ selections: [{ slug: 'a', servings: 2 }, { slug: 'zzz', servings: 2 }], recipesBySlug, ingredientsById });
    expect(list.recipeCount).toBe(1);
    expect(list.items.find((i) => i.id === 'salt').toTaste).toBe(true);
  });
});

describe('formatting', () => {
  it('shows big amounts in kg and l', () => {
    expect(formatBaseAmount(ingredientsById.onion, 1500)).toBe('۱ و نیم کیلوگرم');
    expect(formatBaseAmount(ingredientsById.onion, 450)).toBe('۴۵۰ گرم');
  });
  it('builds a plain-text list without checked or at-home items', () => {
    const list = buildShoppingList({ selections: [{ slug: 'a', servings: 2 }], recipesBySlug, ingredientsById, atHomeIds: new Set(['salt']) });
    const text = shoppingListToText(list, new Set(['eggs']));
    expect(text).toContain('☐ پیاز');
    expect(text).not.toContain('تخم‌مرغ');
    expect(text).not.toContain('نمک');
    expect(describeItem(list.items.find((i) => i.id === 'onion'))).toBe('۳۰۰ گرم');
  });
});
