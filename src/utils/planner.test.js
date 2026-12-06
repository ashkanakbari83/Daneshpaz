import { describe, it, expect } from 'vitest';
import { planWeek, mainOf } from './planner.js';

const price = (amount) => ({ amount, recordedAt: '2026-11-01', source: 'نمونه', status: 'sample', confidence: 'low' });
const ing = (id, packQty, amount) => ({ id, name: id, baseUnit: 'g', unitFactors: {}, package: { quantity: packQty, unit: 'g' }, price: price(amount) });
const ingredientsById = {
  eggs: ing('eggs', 100, 20000),
  chicken: ing('chicken', 100, 90000),
  rice: ing('rice', 100, 10000),
  potato: ing('potato', 100, 8000),
  onion: ing('onion', 100, 5000),
  lentils: ing('lentils', 100, 12000),
  salad: ing('salad', 100, 6000),
};
const line = (ingredientId, quantity = 50) => ({ ingredientId, quantity, unit: 'g', scaling: { rule: 'linear' }, optional: false });
const recipe = (slug, ids) => ({ slug, title: slug, defaultServings: 2, ingredients: ids.map((id) => line(id)) });
const recipes = [
  recipe('chicken-1', ['chicken', 'onion']),
  recipe('chicken-2', ['chicken', 'rice']),
  recipe('egg-1', ['eggs', 'onion']),
  recipe('egg-2', ['eggs', 'potato']),
  recipe('egg-3', ['eggs', 'rice']),
  recipe('rice-1', ['rice', 'onion']),
  recipe('potato-1', ['potato', 'onion']),
  recipe('lentil-1', ['lentils', 'onion']),
  recipe('salad-1', ['salad']),
];
const base = { recipes, ingredientsById, servings: 2 };

describe('mainOf', () => {
  it('uses the first main ingredient by priority and ignores optional ones', () => {
    expect(mainOf(recipes[0])).toBe('chicken');
    expect(mainOf(recipes[3])).toBe('egg');
    expect(mainOf(recipes[8])).toBe('veg');
    expect(mainOf({ ingredients: [{ ingredientId: 'chicken', optional: true }, line('rice')] })).toBe('rice');
  });
});

describe('planWeek', () => {
  it('picks the requested number of different dishes', () => {
    const plan = planWeek({ ...base, meals: 5 });
    expect(plan.slugs).toHaveLength(5);
    expect(new Set(plan.slugs).size).toBe(5);
    expect(plan.total).toBe(plan.list.purchaseTotal);
  });

  it('is cheaper than naively taking the first dishes', () => {
    const plan = planWeek({ ...base, meals: 4 });
    const naive = planWeek({ ...base, meals: 4, locked: ['chicken-1', 'chicken-2'] });
    expect(plan.total).toBeLessThan(naive.total);
  });

  it('keeps variety: no more than the cap of dishes with the same main', () => {
    const plan = planWeek({ ...base, meals: 6 });
    const counts = {};
    for (const s of plan.slugs) counts[mainOf(recipes.find((r) => r.slug === s))] = (counts[mainOf(recipes.find((r) => r.slug === s))] ?? 0) + 1;
    expect(Math.max(...Object.values(counts))).toBeLessThanOrEqual(2);
  });

  it('honours locked and excluded dishes', () => {
    const plan = planWeek({ ...base, meals: 3, locked: ['chicken-1'], excluded: ['salad-1', 'rice-1'] });
    expect(plan.slugs).toContain('chicken-1');
    expect(plan.slugs).not.toContain('salad-1');
    expect(plan.slugs).not.toContain('rice-1');
  });

  it('plans fewer dishes when the budget is too small', () => {
    const full = planWeek({ ...base, meals: 6 });
    const plan = planWeek({ ...base, meals: 6, budget: Math.floor(full.total * 0.6) });
    expect(plan.reduced).toBe(true);
    expect(plan.meals).toBeLessThan(6);
    expect(plan.requestedMeals).toBe(6);
    expect(plan.total).toBeLessThanOrEqual(Math.floor(full.total * 0.6));
    expect(plan.withinBudget).toBe(true);
  });

  it('reports when even one dish does not fit', () => {
    const plan = planWeek({ ...base, meals: 3, budget: 100 });
    expect(plan.meals).toBe(1);
    expect(plan.withinBudget).toBe(false);
  });

  it('counts what is already at home as free', () => {
    const plan = planWeek({ ...base, meals: 3 });
    const withPantry = planWeek({ ...base, meals: 3, atHomeIds: new Set(['onion', 'rice', 'potato']) });
    expect(withPantry.total).toBeLessThan(plan.total);
  });

  it('clamps to the number of available recipes and per-person cost scales with people', () => {
    const plan = planWeek({ ...base, meals: 7, recipes: recipes.slice(0, 3) });
    expect(plan.meals).toBe(3);
    const four = planWeek({ ...base, meals: 3, servings: 4 });
    expect(four.perPerson).toBe(Math.round(four.total / 4));
  });
});
