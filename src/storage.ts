import { useState } from 'react';

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Storage can be unavailable (e.g. private mode); the value then lives only in memory.
  }
}

export function useStoredState(key: string): [string | null, (value: string | null) => void] {
  const [value, setValue] = useState(() => readStorage(key));

  return [
    value,
    (newValue: string | null) => {
      writeStorage(key, newValue);
      setValue(newValue);
    },
  ];
}
