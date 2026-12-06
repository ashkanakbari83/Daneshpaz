import { PANTRY_STAPLES } from './search.js';

/**
 * «با مواد خانه چی بپزم؟» — rank recipes by how many of their core ingredients the user already has.
 * Staples (salt, oil, pepper, turmeric, sugar) are assumed to be at home, like in search.
 * `missing` lists the core ingredients still to buy and `missingCost` is the price of ONE pack of each
 * (an honest upper bound for a first purchase, not a share of a pack).
 *
 * Returns { ready, almost }:
 *   ready  — nothing missing
 *   almost — 1 to `maxMissing` missing, fewest first
 * Both are [{ recipe, missing: [ingredient], missingCost, haveCount, coreCount }], ties by featuredOrder.
 */
export function matchPantry({ recipes, ingredientsById, haveIds, maxMissing = 2 }) {
  const have = new Set(haveIds);
  const ready = [];
  const almost = [];
  for (const recipe of recipes) {
    const core = recipe.ingredients.filter((i) => !i.optional && !PANTRY_STAPLES.has(i.ingredientId));
    const coreIds = [...new Set(core.map((i) => i.ingredientId))];
    const haveCount = coreIds.filter((id) => have.has(id)).length;
    if (haveCount === 0 && coreIds.length > 0) continue;
    const missing = coreIds.filter((id) => !have.has(id)).map((id) => ingredientsById[id]).filter(Boolean);
    const entry = {
      recipe,
      missing,
      missingCost: missing.reduce((sum, ing) => sum + ing.price.amount, 0),
      haveCount,
      coreCount: coreIds.length,
    };
    if (missing.length === 0) ready.push(entry);
    else if (missing.length <= maxMissing) almost.push(entry);
  }
  const byOrder = (a, b) => a.recipe.featuredOrder - b.recipe.featuredOrder;
  ready.sort(byOrder);
  almost.sort((a, b) => a.missing.length - b.missing.length || a.missingCost - b.missingCost || byOrder(a, b));
  return { ready, almost };
}
