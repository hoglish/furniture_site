import { useCallback, useEffect, useRef, useState } from 'react';

export const LS_PREFIX = 'dubrava:';

export function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeLS(key, value) {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch { /* приватный режим / переполнение */ }
}

export function removeLS(key) {
  try { localStorage.removeItem(LS_PREFIX + key); } catch { /* ignore */ }
}

/** useState, синхронизированный с localStorage (и между вкладками). */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => readLS(key, initial));
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    writeLS(key, value);
  }, [key, value]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LS_PREFIX + key) setValue(readLS(key, initial));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reset = useCallback(() => { removeLS(key); setValue(initial); }, [key, initial]);
  return [value, setValue, reset];
}
