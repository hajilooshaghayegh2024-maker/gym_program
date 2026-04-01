'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useSettings } from './SettingsContext';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'system',
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { settings, updateSettings, loading } = useSettings();
  const [theme, setThemeState] = useState<Theme>('system');

  useEffect(() => {
    if (!loading) {
      setThemeState(settings.theme);
    }
  }, [settings.theme, loading]);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    updateSettings({ theme: t });
  };

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const applyTheme = (t: Theme) => {
      root.classList.remove('light', 'dark');
      if (t === 'system') {
        const systemTheme = mediaQuery.matches ? 'dark' : 'light';
        root.classList.add(systemTheme);
      } else {
        root.classList.add(t);
      }
    };

    applyTheme(theme);

    const listener = () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  // Prevent flash by avoiding rendering until initial theme is loaded or defaulting safely
  // if loading, we could render children anyway as applyTheme removes/adds classes

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
