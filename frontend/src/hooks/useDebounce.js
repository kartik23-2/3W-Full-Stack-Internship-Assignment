import { useEffect, useState } from 'react';

/**
 * Delay updating a value until `delay` ms after the last change.
 * Keeps search requests efficient as users type.
 */
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
