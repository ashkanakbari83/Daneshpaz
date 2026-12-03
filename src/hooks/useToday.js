import { useState } from 'react';

/** Today's date as YYYY-MM-DD plus a timestamp, fixed for the lifetime of the component (a page visit). */
export function useToday() {
  const [today] = useState(() => {
    const now = Date.now();
    return { now, iso: new Date(now).toISOString().slice(0, 10) };
  });
  return today;
}
