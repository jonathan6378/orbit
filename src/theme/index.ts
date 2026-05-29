/**
 * Orbit Theme - Central Export
 */

export { palette, lightTheme, darkTheme, type ThemeColors } from './colors';
export { typography, fontWeights, type TypographyVariant } from './typography';
export { spacing, borderRadius, shadows, layout } from './spacing';

export interface OrbitTheme {
  colors: typeof import('./colors').lightTheme;
  typography: typeof import('./typography').typography;
  spacing: typeof import('./spacing').spacing;
  borderRadius: typeof import('./spacing').borderRadius;
  shadows: typeof import('./spacing').shadows;
  layout: typeof import('./spacing').layout;
}
