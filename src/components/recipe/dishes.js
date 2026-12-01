/* slug → picture + background tone. Unknown slugs fall back to a category-based picture. */
export const DISHES = {
  'tomato-omelet': { kind: 'omelet', bg: ['#fde8d0', '#f8c99b'] },
  'mushroom-omelet': { kind: 'omelet', mushroom: true, bg: ['#f6ead9', '#e8c9a3'] },
  'fried-egg': { kind: 'egg', bg: ['#fff3cf', '#f9dc8e'] },
  'simple-pasta': { kind: 'pasta', bg: ['#fde2d4', '#f4b49b'] },
  'pasta-garlic-yogurt': { kind: 'pasta', creamy: true, bg: ['#f1f3e4', '#d3dfb9'] },
  'potato-kuku': { kind: 'patties', bg: ['#f9e6cf', '#eebf86'] },
  'potato-cutlet': { kind: 'patties', cutlet: true, bg: ['#f6dcc2', '#e3a870'] },
  'lentil-soup': { kind: 'soup', liquid: '#d98a30', grain: '#f4bd5a', bg: ['#fbe6c8', '#f0c27a'] },
  'simple-ash': { kind: 'soup', liquid: '#a3a85c', grain: '#e6e0a0', herb: '#2f7a3a', bg: ['#e8f0dc', '#c1d6a6'] },
  'bean-stew': { kind: 'soup', liquid: '#b8452c', beans: true, bg: ['#fadad0', '#eeaa96'] },
  'vegetable-stew': { kind: 'soup', liquid: '#cf6a3a', grain: '#f0c14e', bg: ['#fbe0d2', '#f0b08e'] },
  'potato-khorak': { kind: 'soup', liquid: '#d58a3a', grain: '#f4d27a', bg: ['#faead0', '#efc98a'] },
  'chicken-potato-pan': { kind: 'chicken', bg: ['#f6e2d2', '#e8b58b'] },
  'chicken-bell-pepper': { kind: 'chicken', pepper: true, bg: ['#f9dfd0', '#eaa98a'] },
  'plain-rice': { kind: 'rice', saffron: true, bg: ['#e4efec', '#b9d9d3'] },
  'lentil-polo': { kind: 'rice', polo: true, bg: ['#ecefe0', '#cbd8a8'] },
  'rice-pudding': { kind: 'pudding', bg: ['#fbe8ef', '#efbfd0'] },
  'shirazi-salad': { kind: 'salad', bg: ['#e2f1dc', '#b5d99f'] },
  'yogurt-cucumber': { kind: 'yogurt', bg: ['#e4f2f0', '#b9dcd6'] },
  'oven-potatoes': { kind: 'wedges', bg: ['#fdecc8', '#f2c978'] },
};

const FALLBACK_BY_CATEGORY = {
  salad: { kind: 'salad', bg: ['#e2f1dc', '#b5d99f'] },
  dessert: { kind: 'pudding', bg: ['#fbe8ef', '#efbfd0'] },
  breakfast: { kind: 'egg', bg: ['#fff3cf', '#f9dc8e'] },
};
const FALLBACK = { kind: 'generic', bg: ['#e8f1ea', '#c3dac9'] };

export const dishFor = (recipe) =>
  DISHES[recipe.slug] ?? recipe.categorySlugs?.map((c) => FALLBACK_BY_CATEGORY[c]).find(Boolean) ?? FALLBACK;

