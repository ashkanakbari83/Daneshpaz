import { buildShoppingList } from './shopping.js';

/**
 * Weekly meal planner: pick N different recipes whose MERGED shopping list is cheapest,
 * without eating the same thing all week.
 *
 * Cost is the real purchase total (whole packs shared between recipes), so recipes that reuse
 * the same onions, rice or eggs are favoured automatically. Variety is enforced by "main
 * ingredient": no more than `ceil(meals / 3)` (min 2) dishes built on the same main.
 */

const MAINS = [
  ['chicken', ['chicken']],
  ['egg', ['eggs']],
  ['legume', ['lentils', 'canned-beans']],
  ['pasta', ['pasta']],
  ['rice', ['rice']],
  ['potato', ['potato']],
];

/** The ingredient a dish is "about", for the variety rule: chicken, egg, legume, pasta, rice, potato or veg. */
export function mainOf(recipe) {
  const ids = new Set(recipe.ingredients.filter((i) => !i.optional).map((i) => i.ingredientId));
  for (const [main, any] of MAINS) if (any.some((id) => ids.has(id))) return main;
  return 'veg';
}

export const MIN_MEALS = 1;
export const MAX_MEALS = 7;
const varietyCap = (meals) => Math.max(2, Math.ceil(meals / 3));

/**
 * @param recipes        all recipes
 * @param ingredientsById
 * @param meals          how many dishes to plan (1–7)
 * @param servings       people eating each dish
 * @param atHomeIds      Set of ingredient ids already at home
 * @param locked         slugs that must stay in the plan
 * @param excluded       slugs that must not appear
 * @param budget         optional weekly budget in toman; when the plan is over it, fewer dishes are planned
 * @returns { slugs, meals, requestedMeals, total, perPerson, list, budget, withinBudget, reduced }
 */
export function planWeek({ recipes, ingredientsById, meals, servings, atHomeIds = new Set(), locked = [], excluded = [], budget = null }) {
  const requested = Math.min(MAX_MEALS, Math.max(MIN_MEALS, meals));
  const recipesBySlug = Object.fromEntries(recipes.map((r) => [r.slug, r]));
  const banned = new Set(excluded);
  const pool = recipes.filter((r) => !banned.has(r.slug));
  const keep = locked.filter((s) => recipesBySlug[s] && !banned.has(s));

  const cache = new Map();
  const costOf = (slugs) => {
    const key = [...slugs].sort().join('|');
    if (!cache.has(key)) {
      cache.set(key, buildShoppingList({ selections: slugs.map((slug) => ({ slug, servings })), recipesBySlug, ingredientsById, atHomeIds }));
    }
    return cache.get(key);
  };

  const pick = (count) => {
    const target = Math.min(count, pool.length);
    const cap = varietyCap(target);
    const withinCap = (slugs) => {
      const seen = {};
      for (const s of slugs) {
        const m = mainOf(recipesBySlug[s]);
        seen[m] = (seen[m] ?? 0) + 1;
        if (seen[m] > cap) return false;
      }
      return true;
    };
    const chosen = keep.slice(0, target);

    // Greedy: keep adding the dish that raises the merged total the least.
    while (chosen.length < target) {
      const options = pool.filter((r) => !chosen.includes(r.slug));
      const allowed = options.filter((r) => withinCap([...chosen, r.slug]));
      const from = allowed.length ? allowed : options;
      let best = null;
      for (const r of from) {
        const total = costOf([...chosen, r.slug]).purchaseTotal;
        if (!best || total < best.total) best = { slug: r.slug, total };
      }
      chosen.push(best.slug);
    }

    // Local search: swap any unlocked dish for a cheaper alternative until nothing improves.
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < chosen.length; i += 1) {
        if (keep.includes(chosen[i])) continue;
        const current = costOf(chosen).purchaseTotal;
        for (const r of pool) {
          if (chosen.includes(r.slug)) continue;
          const next = [...chosen.slice(0, i), r.slug, ...chosen.slice(i + 1)];
          if (!withinCap(next) && withinCap(chosen)) continue;
          if (costOf(next).purchaseTotal < current) {
            chosen[i] = r.slug;
            improved = true;
            break;
          }
        }
      }
    }
    return chosen;
  };

  let count = requested;
  let slugs = pick(count);
  let list = costOf(slugs);
  // Over budget: plan one dish fewer until it fits (never fewer than the locked dishes, nor 1).
  while (budget && list.purchaseTotal > budget && count > Math.max(1, keep.length)) {
    count -= 1;
    slugs = pick(count);
    list = costOf(slugs);
  }

  return {
    slugs,
    meals: slugs.length,
    requestedMeals: requested,
    total: list.purchaseTotal,
    perPerson: servings > 0 ? Math.round(list.purchaseTotal / servings) : list.purchaseTotal,
    list,
    budget,
    withinBudget: !budget || list.purchaseTotal <= budget,
    reduced: slugs.length < requested,
  };
}
