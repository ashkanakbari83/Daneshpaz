import { describe, it, expect } from 'vitest';
import { matchPantry } from './pantryMatch.js';

const ing = (id, amount) => ({ id, name: id, price: { amount } });
const ingredientsById = Object.fromEntries([ing('eggs', 100), ing('tomato', 50), ing('onion', 30), ing('rice', 200), ing('oil', 999), ing('salt', 9)].map((i) => [i.id, i]));
const line = (ingredientId, optional = false) => ({ ingredientId, optional });
const recipes = [
  { slug: 'a', featuredOrder: 2, ingredients: [line('eggs'), line('tomato'), line('oil'), line('salt')] },
  { slug: 'b', featuredOrder: 1, ingredients: [line('eggs'), line('onion'), line('rice')] },
  { slug: 'c', featuredOrder: 3, ingredients: [line('rice'), line('tomato'), line('onion'), line('eggs')] },
  { slug: 'd', featuredOrder: 4, ingredients: [line('rice')] },
];

describe('matchPantry', () => {
  it('treats staples as at home and splits ready / almost', () => {
    const { ready, almost } = matchPantry({ recipes, ingredientsById, haveIds: ['eggs', 'tomato'] });
    expect(ready.map((e) => e.recipe.slug)).toEqual(['a']);
    expect(almost.map((e) => e.recipe.slug)).toEqual(['b', 'c']); // b misses onion+rice (2), c misses rice+onion (2)
    expect(almost[0].missing.map((m) => m.id).sort()).toEqual(['onion', 'rice']);
  });

  it('fewest missing first, then cheaper, and reports the cost of one pack each', () => {
    const { almost } = matchPantry({ recipes, ingredientsById, haveIds: ['eggs', 'onion'] });
    expect(almost.map((e) => e.recipe.slug)).toEqual(['a', 'b', 'c']);
    expect(almost[0].missingCost).toBe(50);
    expect(almost[1].missingCost).toBe(200);
  });

  it('skips recipes sharing nothing with the pantry, and ignores optional ingredients', () => {
    const withOptional = [{ slug: 'e', featuredOrder: 1, ingredients: [line('eggs'), line('tomato', true)] }];
    expect(matchPantry({ recipes: withOptional, ingredientsById, haveIds: ['eggs'] }).ready).toHaveLength(1);
    expect(matchPantry({ recipes, ingredientsById, haveIds: [] })).toEqual({ ready: [], almost: [] });
  });

  it('caps how many missing ingredients still count as almost', () => {
    const { almost } = matchPantry({ recipes, ingredientsById, haveIds: ['eggs'], maxMissing: 1 });
    expect(almost.map((e) => e.recipe.slug)).toEqual(['a']);
  });
});
