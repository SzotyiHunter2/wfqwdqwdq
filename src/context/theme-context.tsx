
'use client';
import { createContext, useState, useEffect, type ReactNode, useContext } from 'react';

export type Theme = 'default' | 'christmas' | 'halloween' | 'easter' | 'newyear';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getThemeForDate = (date: Date): Theme => {
    const month = date.getMonth(); // 0-11
    const day = date.getDate();

    // Halloween: Október
    if (month === 9) { // Október
        return 'halloween';
    }
    // Karácsony: December
    if (month === 11) { // December
        return 'christmas';
    }
    // Újév: Dec. 28-tól Jan. 5-ig
    if ((month === 11 && day >= 28) || (month === 0 && day <= 5)) {
        return 'newyear';
    }
    // Húsvét: Március 15-től Április 15-ig (egyszerűsített)
    if ((month === 2 && day >= 15) || (month === 3 && day <= 15)) { // Március 15 - Április 15
        return 'easter';
    }

    return 'default';
};


export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('default');

  useEffect(() => {
    const currentTheme = getThemeForDate(new Date());
    setTheme(currentTheme);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const value = {
    theme,
    setTheme, // Meghagyjuk a manuális felülbírálás lehetőségét későbbre, de a logikát az useEffect kezeli
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
