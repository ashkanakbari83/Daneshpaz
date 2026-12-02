import { scaleQuantity, roundQuantity } from './scaling.js';
import { toBaseQuantity, computeRecipeCost } from './cost.js';
import { formatIngredientAmount, formatQuantity, formatUnit } from './units.js';

/** Store-aisle groups, in the order a shopper walks through them. */
export const SECTIONS = [
  { key: 'produce', label: 'میوه و سبزی' },
  { key: 'protein', label: 'گوشت و تخم‌مرغ' },
  { key: 'dairy', label: 'لبنیات' },
  { key: 'pantry', label: 'خشکبار، ادویه و کنسرو' },
];
const SECTION_OF = {
  tomato: 'produce', onion: 'produce', garlic: 'produce', potato: 'produce', cucumber: 'produce',
  parsley: 'produce', carrot: 'produce', 'bell-pepper': 'produce', mushroom: 'produce', mint: 'produce',
  chicken: 'protein', eggs: 'protein',
  butter: 'dairy', yogurt: 'dairy', cheese: 'dairy', milk: 'dairy',
};
export const sectionOf = (ingredientId) => SECTION_OF[ingredientId] ?? 'pantry';

/**
 * Merge several recipes into ONE shopping list.
 *
 * Why this matters for a student: buying for two recipes together shares packs
 * (150 g of onion + 100 g of onion = one pack, not two), so the joint list is
 * usually cheaper than the sum of the per-recipe lists. `savings` shows that gap.
 *
 * selections: [{ slug, servings }]. Optional ingredients are left out, like in cost totals.
 * Quantities that cannot be converted to the ingredient's base unit stay listed
 * (as `manual`) so nothing silently disappears from the list.
 */
export function buildShoppingList({ selections, recipesBySlug, ingredientsById, atHomeIds = new Set() }) {
  const merged = new Map();
  let separateTotal = 0;
  let recipeCount = 0;

  for (const selection of selections) {
    const recipe = recipesBySlug[selection.slug];
    if (!recipe) continue;
    recipeCount += 1;
    const servings = selection.servings ?? recipe.defaultServings;
    separateTotal += computeRecipeCost({ recipe, ingredientsById, servings, atHomeIds }).purchaseTotal;

    for (const entry of recipe.ingredients) {
      if (entry.optional) continue;
      const ingredient = ingredientsById[entry.ingredientId];
      if (!ingredient) continue;
      const item = merged.get(ingredient.id) ?? { ingredient, base: 0, manual: [], usedBy: [] };
      merged.set(ingredient.id, item);
      if (!item.usedBy.includes(recipe.title)) item.usedBy.push(recipe.title);

      if (entry.unit === 'to_taste') {
        item.toTaste = true;
        continue;
      }
      const scaled = scaleQuantity({
        quantity: entry.quantity,
        baseServings: recipe.defaultServings,
        servings,
        rule: entry.scaling?.rule ?? 'linear',
        exponent: entry.scaling?.exponent,
      });
      const quantity = roundQuantity(scaled, entry.unit);
      const base = toBaseQuantity(ingredient, quantity, entry.unit);
      if (base === null) item.manual.push({ quantity, unit: entry.unit });
      else item.base += base;
    }
  }

  const items = [...merged.values()].map((item) => {
    const { ingredient } = item;
    const pack = ingredient.package.quantity;
    const packs = item.base > 0 ? Math.ceil(item.base / pack - 1e-9) : 0;
    return {
      ...item,
      id: ingredient.id,
      section: sectionOf(ingredient.id),
      atHome: atHomeIds.has(ingredient.id),
      packs,
      packCost: packs * ingredient.price.amount,
    };
  });

  const order = (a, b) =>
    SECTIONS.findIndex((s) => s.key === a.section) - SECTIONS.findIndex((s) => s.key === b.section) ||
    a.ingredient.name.localeCompare(b.ingredient.name, 'fa');
  items.sort(order);

  const purchaseTotal = Math.round(items.filter((i) => !i.atHome).reduce((sum, i) => sum + i.packCost, 0));
  return {
    items,
    recipeCount,
    purchaseTotal,
    separateTotal: Math.round(separateTotal),
    savings: Math.max(0, Math.round(separateTotal) - purchaseTotal),
  };
}

/** «۱ و نیم کیلوگرم» / «۳ عدد»: big g and ml amounts read better as kg and l. */
export function formatBaseAmount(ingredient, base) {
  let unit = ingredient.baseUnit;
  let quantity = base;
  if (unit === 'g' && base >= 1000) { quantity = base / 1000; unit = 'kg'; }
  else if (unit === 'ml' && base >= 1000) { quantity = base / 1000; unit = 'l'; }
  return formatIngredientAmount(roundQuantity(quantity, unit), unit);
}

/** One line of the shared list, e.g. «گوجه‌فرنگی — ۴۰۰ گرم». */
export function describeItem(item) {
  const parts = [];
  if (item.base > 0) parts.push(formatBaseAmount(item.ingredient, item.base));
  for (const m of item.manual) parts.push(`${formatQuantity(m.quantity)} ${formatUnit(m.unit)}`);
  if (item.toTaste) parts.push('به‌میزان لازم');
  return parts.join(' + ');
}

/** Plain-text version for pasting into a chat or notes app. */
export function shoppingListToText(list, checkedIds = new Set()) {
  const lines = ['لیست خرید دانش‌پز'];
  for (const section of SECTIONS) {
    const rows = list.items.filter((i) => i.section === section.key && !i.atHome && !checkedIds.has(i.id));
    if (!rows.length) continue;
    lines.push('', `${section.label}:`, ...rows.map((i) => `☐ ${i.ingredient.name} — ${describeItem(i)}`));
  }
  return lines.join('\n');
}
