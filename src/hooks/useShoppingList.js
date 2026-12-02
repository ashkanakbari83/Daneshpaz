import { useCallback, useSyncExternalStore } from 'react';
import { createLocalStore, isStringList } from '@/store/localStore';
import { useStoredList } from './useStoredList';

const isSelectionList = (value) =>
  Array.isArray(value) &&
  value.every((x) => x && typeof x.slug === 'string' && Number.isInteger(x.servings) && x.servings >= 1 && x.servings <= 12);

const listStore = createLocalStore('daneshpaz:shopping', [], isSelectionList);
const checkedStore = createLocalStore('daneshpaz:shopping-checked', [], isStringList);

/** Recipes the user wants to shop for, each with its own servings. Saved in this browser only. */
export function useShoppingList() {
  const items = useSyncExternalStore(listStore.subscribe, listStore.getSnapshot, listStore.getServerSnapshot);
  const checked = useStoredList(checkedStore);

  const has = useCallback((slug) => items.some((x) => x.slug === slug), [items]);
  const add = useCallback((slug, servings) => {
    const rest = listStore.getSnapshot().filter((x) => x.slug !== slug);
    listStore.set([...rest, { slug, servings }]);
  }, []);
  const setServings = useCallback((slug, servings) => {
    listStore.set(listStore.getSnapshot().map((x) => (x.slug === slug ? { ...x, servings } : x)));
  }, []);
  const remove = useCallback((slug) => listStore.set(listStore.getSnapshot().filter((x) => x.slug !== slug)), []);
  const clear = useCallback(() => {
    listStore.set([]);
    checkedStore.set([]);
  }, []);

  return { items, has, add, setServings, remove, clear, checked };
}
