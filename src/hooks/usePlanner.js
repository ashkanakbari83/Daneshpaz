import { useCallback, useSyncExternalStore } from 'react';
import { createLocalStore, isStringList } from '@/store/localStore';
import { MIN_MEALS, MAX_MEALS } from '@/utils/planner';

export const DEFAULT_PLANNER = { budget: null, people: 2, meals: 5, excluded: [], locked: [] };

const isPlanner = (v) =>
  v && typeof v === 'object' &&
  (v.budget === null || (Number.isFinite(v.budget) && v.budget > 0)) &&
  Number.isInteger(v.people) && v.people >= 1 && v.people <= 12 &&
  Number.isInteger(v.meals) && v.meals >= MIN_MEALS && v.meals <= MAX_MEALS &&
  isStringList(v.excluded) && isStringList(v.locked);

const store = createLocalStore('daneshpaz:planner', DEFAULT_PLANNER, isPlanner);

/**
 * Settings of the weekly planner, saved in this browser. Changing budget, people or meals starts
 * a fresh plan (swaps are forgotten); `swap` replaces one dish and keeps the others as they are.
 */
export function usePlanner() {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  const update = useCallback((patch) => store.set({ ...store.getSnapshot(), ...patch, excluded: [], locked: [] }), []);
  const setBudget = useCallback((budget) => update({ budget }), [update]);
  const setPeople = useCallback((n) => update({ people: Math.min(12, Math.max(1, n)) }), [update]);
  const setMeals = useCallback((n) => update({ meals: Math.min(MAX_MEALS, Math.max(MIN_MEALS, n)) }), [update]);
  const swap = useCallback((slug, currentSlugs) => {
    const cur = store.getSnapshot();
    store.set({
      ...cur,
      excluded: [...new Set([...cur.excluded, slug])],
      locked: currentSlugs.filter((s) => s !== slug),
    });
  }, []);
  const resetSwaps = useCallback(() => store.set({ ...store.getSnapshot(), excluded: [], locked: [] }), []);

  return { ...state, setBudget, setPeople, setMeals, swap, resetSwaps };
}
