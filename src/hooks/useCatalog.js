import { useMemo } from 'react';
import { getCatalog, getRecipeBundle } from '@/services/contentService';
import { applyPriceOverrides } from '@/utils/prices';
import { useAsync } from './useAsync';
import { usePriceOverrides } from './usePriceOverrides';

/** Layer the user's own prices over a list of ingredients and rebuild the id lookup. */
function withOverrides(ingredients, overrides) {
  const list = applyPriceOverrides(ingredients, overrides);
  return { list, byId: list === ingredients ? null : Object.fromEntries(list.map((i) => [i.id, i])) };
}

/** Same as useAsync(getCatalog) but every cost uses the user's own saved prices when they have any. */
export function useCatalog() {
  const state = useAsync(getCatalog, []);
  const { overrides } = usePriceOverrides();
  const data = useMemo(() => {
    if (!state.data) return null;
    const { list, byId } = withOverrides(state.data.ingredients, overrides);
    return byId ? { ...state.data, ingredients: list, ingredientsById: byId } : state.data;
  }, [state.data, overrides]);
  return { ...state, data };
}

/** Same as useAsync(getRecipeBundle) with the user's own prices applied. */
export function useRecipeBundle(slug) {
  const state = useAsync(() => getRecipeBundle(slug), [slug]);
  const { overrides } = usePriceOverrides();
  const data = useMemo(() => {
    if (!state.data) return null;
    const ingredients = Object.values(state.data.ingredientsById);
    const { byId } = withOverrides(ingredients, overrides);
    return byId ? { ...state.data, ingredientsById: byId } : state.data;
  }, [state.data, overrides]);
  return { ...state, data };
}
