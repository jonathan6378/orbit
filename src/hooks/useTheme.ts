/**
 * Theme hook for accessing current theme colors and utilities
 */

import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, ThemeColors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing, borderRadius, shadows, layout } from '@/theme/spacing';
import { useSettingsStore } from '@/stores/settingsStore';

export interface UseThemeReturn {
  colors: ThemeColors;
  typography: typeof typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  shadows: typeof shadows;
  layout: typeof layout;
  isDark: boolean;
}

export function useTheme(): UseThemeReturn {
  const systemScheme = useColorScheme();
  const themePreference = useSettingsStore((s) => s.themeMode);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemScheme === 'dark');

  const colors = isDark ? darkTheme : lightTheme;

  return {
    colors,
    typography,
    spacing,
    borderRadius,
    shadows,
    layout,
    isDark,
  };
}
