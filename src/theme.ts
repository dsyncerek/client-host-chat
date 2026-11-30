import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from './storage';

export type Theme = 'light' | 'dark';

export const THEME_KEY = 'theme';

export function getInitialTheme(): Theme {
  const stored = readStorage(THEME_KEY);

  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
  }, [theme]);

  return [
    theme,
    () => {
      const next = theme === 'dark' ? 'light' : 'dark';
      writeStorage(THEME_KEY, next);
      setTheme(next);
    },
  ];
}
