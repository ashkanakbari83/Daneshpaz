import { useCallback, useSyncExternalStore } from 'react';
import { createLocalStore } from '@/store/localStore';

export const MAX_PEOPLE = 8;
const FALLBACK = { people: ['من', 'نفر ۲'], payer: 0, paid: null };

const isDong = (v) =>
  v && Array.isArray(v.people) && v.people.length >= 1 && v.people.length <= MAX_PEOPLE &&
  v.people.every((p) => typeof p === 'string') &&
  Number.isInteger(v.payer) && v.payer >= 0 && v.payer < v.people.length &&
  (v.paid === null || (Number.isFinite(v.paid) && v.paid > 0));

const store = createLocalStore('daneshpaz:dong', FALLBACK, isDong);

/**
 * «دنگ»: who shares the bill (names), who paid, and the real receipt total if it
 * differs from our estimate. Saved in this browser; the people list outlives one shopping list.
 */
export function useDong() {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  const setCount = useCallback((count) => {
    const n = Math.min(MAX_PEOPLE, Math.max(1, count));
    const cur = store.getSnapshot();
    const people = Array.from({ length: n }, (_, i) => cur.people[i] ?? `نفر ${i + 1}`);
    store.set({ ...cur, people, payer: Math.min(cur.payer, n - 1) });
  }, []);
  const setName = useCallback((index, name) => {
    const cur = store.getSnapshot();
    store.set({ ...cur, people: cur.people.map((p, i) => (i === index ? name : p)) });
  }, []);
  const setPayer = useCallback((payer) => store.set({ ...store.getSnapshot(), payer }), []);
  const setPaid = useCallback((paid) => store.set({ ...store.getSnapshot(), paid }), []);

  return { ...state, setCount, setName, setPayer, setPaid };
}
