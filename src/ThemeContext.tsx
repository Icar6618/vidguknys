import React, { createContext, useContext, useState } from 'react';
import { Platform, ViewStyle } from 'react-native';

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
  accent: string;
  accentSoft: string;
  activeOptionBg: string;
  glassCard: ViewStyle;
  glassModal: ViewStyle;
}

const webBlur = (px: number, sat: number): ViewStyle =>
  Platform.OS === 'web'
    ? ({
        backdropFilter: `blur(${px}px) saturate(${sat}%)`,
        WebkitBackdropFilter: `blur(${px}px) saturate(${sat}%)`,
      } as ViewStyle)
    : {};

export const THEMES: Record<ThemeId, ThemePalette> = {
  dark: {
    id: 'dark',
    label: 'Темна',
    isLight: false,
    outerBg: '#05060B',
    bg: '#090B12',
    bgElevated: 'rgba(18, 22, 34, 0.78)',
    bgCard: 'rgba(255, 255, 255, 0.055)',
    border: 'rgba(255, 255, 255, 0.11)',
    borderStrong: 'rgba(255, 255, 255, 0.22)',
    text: '#E8E6E1',
    textMuted: '#8B909E',
    textDim: '#595E6B',
    primaryBtnBg: '#38D4FF',
    primaryBtnText: '#081018',
    accent: '#38D4FF',
    accentSoft: 'rgba(56, 212, 255, 0.14)',
    activeOptionBg: 'rgba(56, 212, 255, 0.14)',
    glassCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.055)',
      borderColor: 'rgba(255, 255, 255, 0.12)',
      ...webBlur(16, 150),
    },
    glassModal: {
      backgroundColor: 'rgba(14, 17, 28, 0.86)',
      borderColor: 'rgba(255, 255, 255, 0.16)',
      ...webBlur(22, 160),
    },
  },
  light: {
    id: 'light',
    label: 'Світла',
    isLight: true,
    outerBg: '#E6E3DC',
    bg: '#F4F2ED',
    bgElevated: 'rgba(255, 255, 255, 0.82)',
    bgCard: 'rgba(255, 255, 255, 0.62)',
    border: 'rgba(26, 29, 36, 0.10)',
    borderStrong: 'rgba(26, 29, 36, 0.24)',
    text: '#1A1D24',
    textMuted: '#5C6270',
    textDim: '#8A909E',
    primaryBtnBg: '#0088CC',
    primaryBtnText: '#FFFFFF',
    accent: '#0088CC',
    accentSoft: 'rgba(0, 136, 204, 0.12)',
    activeOptionBg: 'rgba(0, 136, 204, 0.12)',
    glassCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.62)',
      borderColor: 'rgba(255, 255, 255, 0.85)',
      ...webBlur(16, 150),
    },
    glassModal: {
      backgroundColor: 'rgba(248, 246, 241, 0.88)',
      borderColor: 'rgba(255, 255, 255, 0.9)',
      ...webBlur(22, 160),
    },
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
