import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '../config/api';

const THEME_STORAGE_KEY = 'ems_app_theme_mode';

export type AppThemeMode = 'light' | 'dim' | 'dark';

type ThemeContextValue = {
  themeMode: AppThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => void;
  setThemeMode: (mode: AppThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  themeMode: 'light',
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
  setThemeMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<AppThemeMode>('light');

  useEffect(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'dark' || saved === 'dim' || saved === 'light') {
          setThemeModeState(saved);
        }
      }
    } catch {}
    apiClient
      .get('/account/settings')
      .then((res) => {
        const s = res.data?.settings || res.data?.data || res.data || {};
        if (s.themeMode === 'dark' || s.themeMode === 'dim' || s.themeMode === 'light') {
          setThemeModeState(s.themeMode);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const styleId = 'ems-dark-mode-style';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    // Remove old invert-hack styles; keep a clean slate for class hooks if needed later.
    styleEl.textContent = '';
    document.documentElement.classList.remove('ems-dark', 'ems-dim');
    if (themeMode === 'dark') {
      document.documentElement.classList.add('ems-dark');
    } else if (themeMode === 'dim') {
      document.documentElement.classList.add('ems-dim');
    }
  }, [themeMode]);

  const setThemeMode = (mode: AppThemeMode) => {
    setThemeModeState(mode);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      }
    } catch {}
    apiClient.put('/account/settings', { themeMode: mode }).catch(() => {});
  };

  const setTheme = (dark: boolean) => {
    setThemeMode(dark ? 'dark' : 'light');
  };

  const toggleTheme = () => {
    setThemeMode(themeMode === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        isDark: themeMode !== 'light',
        toggleTheme,
        setTheme,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
