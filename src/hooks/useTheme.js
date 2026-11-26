import { useEffect, useState, useCallback } from 'react';

const KEY = 'arsh-theme';

export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const applyTheme = useCallback((next, withTransition = true) => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const commit = () => {
      root.dataset.theme = next;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', next === 'dark' ? '#1A1818' : '#E8E4E0');
      }
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      setThemeState(next);
    };

    if (withTransition && !reducedMotion && document.startViewTransition) {
      document.startViewTransition(() => {
        commit();
      });
    } else {
      commit();
    }
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === 'dark' ? 'light' : 'dark', true);
  }, [theme, applyTheme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      try {
        if (!localStorage.getItem(KEY)) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      } catch {}
    };
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, [applyTheme]);

  return { theme, toggleTheme, setTheme: applyTheme, isDark: theme === 'dark' };
}
