import { useCallback, useSyncExternalStore } from 'react';
import { createLocalStore } from '@/store/localStore';
import { isOverrideMap } from '@/utils/prices';

const store = createLocalStore('daneshpaz:price-overrides', {}, isOverrideMap);

/** The user's own prices (typed from receipts). Saved in this browser; they beat the bundled prices. */
export function usePriceOverrides() {
  const overrides = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const setPrice = useCallback((id, { amount, packageQuantity, recordedAt }) => {
    store.set({ ...store.getSnapshot(), [id]: { amount, ...(packageQuantity ? { packageQuantity } : {}), recordedAt } });
  }, []);
  const reset = useCallback((id) => {
    const { [id]: _removed, ...rest } = store.getSnapshot();
    store.set(rest);
  }, []);
  return { overrides, setPrice, reset };
}
