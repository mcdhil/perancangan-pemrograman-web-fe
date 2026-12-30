import { useState, useEffect } from 'react';

/**
 * Menunda pembaruan nilai (debouncing) sampai pengguna berhenti mengetik
 * selama `delay` milidetik, sehingga filter/komputasi berat tidak berjalan
 * di setiap ketikan.
 */
export function useDebounce(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
