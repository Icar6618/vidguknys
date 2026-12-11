import React, { createContext, useContext, useState } from 'react';

export type ThemeId = 'dark' | 'light';

export interface ThemePalette {
  id: ThemeId;
  label: string;
  isLight: boolean;
  outerBg: string;
  bg: string;
  bgElevated: string;
  bgCard: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textDim: string;
  primaryBtnBg: string;
  primaryBtnText: string;
  activeOptionBg: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  dark: {
    id: 'dark',
    label: 'Темна',
    isLight: false,
    outerBg: '#06070A',
    bg: '#0B0D12',
    bgElevated: '#12151E',
    bgCard: '#151924',
    border: 'rgba(232, 230, 225, 0.10)',
    borderStrong: 'rgba(232, 230, 225, 0.24)',
    text: '#E8E6E1',
    textMuted: '#8B909E',
    textDim: '#595E6B',
    primaryBtnBg: '#E8E6E1',
    primaryBtnText: '#0B0D12',
    activeOptionBg: 'rgba(232, 230, 225, 0.14)',
  },
  light: {
    id: 'light',
    label: 'Світла',
    isLight: true,
    outerBg: '#E6E3DC',
    bg: '#F4F2ED',
    bgElevated: '#FFFFFF',
    bgCard: '#EAE7E0',
    border: 'rgba(26, 29, 36, 0.10)',
    borderStrong: 'rgba(26, 29, 36, 0.28)',
    text: '#1A1D24',
    textMuted: '#5C6270',
    textDim: '#8A909E',
    primaryBtnBg: '#1A1D24',
    primaryBtnText: '#F4F2ED',
    activeOptionBg: 'rgba(26, 29, 36, 0.10)',
  },
};

export const THEME_LIST: ThemePalette[] = [THEMES.dark, THEMES.light];

interface ThemeContextValue {
  theme: ThemePalette;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: THEMES.dark,
  themeId: 'dark',
  setThemeId: () => {},
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [themeId, setThemeId] = useState<ThemeId>('dark');
  const toggleTheme = () =>
    setThemeId((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider
      value={{ theme: THEMES[themeId], themeId, setThemeId, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
