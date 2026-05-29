/**
 * Orbit Color System
 * 
 * Inspired by: Locket Widget, Arc Browser, Apple Photos
 * Philosophy: Warm, emotional, premium, minimal
 */

export const palette = {
  // Neutrals - warm undertones
  white: '#FFFFFF',
  warmWhite: '#FAFAF8',
  cream: '#F7F5F2',
  beige: '#F0EDE8',
  lightGray: '#E8E5E0',
  gray: '#B8B5B0',
  mediumGray: '#8A8680',
  darkGray: '#4A4745',
  charcoal: '#2A2725',
  softBlack: '#1A1715',
  black: '#0D0B0A',

  // Accent - Blush Pink
  pinkLight: '#FFF0ED',
  pink: '#FFD6CC',
  pinkMedium: '#FFB3A3',
  pinkDark: '#E8887A',

  // Accent - Muted Lavender
  lavenderLight: '#F3EEFF',
  lavender: '#E0D4FF',
  lavenderMedium: '#C4B0F0',
  lavenderDark: '#9B7DD4',

  // Accent - Pale Blue
  blueLight: '#EDF5FF',
  blue: '#D4E8FF',
  blueMedium: '#A3CCFF',
  blueDark: '#6BA3E8',

  // Accent - Soft Peach
  peachLight: '#FFF5ED',
  peach: '#FFE6D4',
  peachMedium: '#FFCCA3',
  peachDark: '#E8A36B',

  // Semantic
  success: '#4CAF8B',
  warning: '#F5A623',
  error: '#E85D5D',
  info: '#6BA3E8',

  // Transparent
  overlay: 'rgba(13, 11, 10, 0.5)',
  overlayLight: 'rgba(13, 11, 10, 0.3)',
  glass: 'rgba(255, 255, 255, 0.8)',
  glassDark: 'rgba(26, 23, 21, 0.8)',
} as const;

export const lightTheme = {
  background: palette.warmWhite,
  backgroundSecondary: palette.cream,
  backgroundTertiary: palette.beige,
  surface: palette.white,
  surfaceElevated: palette.white,
  
  text: palette.softBlack,
  textSecondary: palette.mediumGray,
  textTertiary: palette.gray,
  textInverse: palette.warmWhite,
  
  border: palette.lightGray,
  borderLight: palette.beige,
  
  accent: palette.pinkMedium,
  accentSecondary: palette.lavenderMedium,
  accentTertiary: palette.blueMedium,
  
  tabBar: palette.white,
  tabBarBorder: palette.beige,
  tabBarActive: palette.softBlack,
  tabBarInactive: palette.gray,
  
  card: palette.white,
  cardShadow: 'rgba(0, 0, 0, 0.04)',
  
  skeleton: palette.beige,
  skeletonHighlight: palette.cream,
  
  overlay: palette.overlay,
  glass: palette.glass,
  
  statusBar: 'dark' as const,
};

export const darkTheme = {
  background: palette.softBlack,
  backgroundSecondary: palette.charcoal,
  backgroundTertiary: '#222020',
  surface: '#1F1D1C',
  surfaceElevated: '#2A2725',
  
  text: palette.warmWhite,
  textSecondary: palette.gray,
  textTertiary: palette.mediumGray,
  textInverse: palette.softBlack,
  
  border: '#333030',
  borderLight: '#2A2725',
  
  accent: palette.pinkMedium,
  accentSecondary: palette.lavenderMedium,
  accentTertiary: palette.blueMedium,
  
  tabBar: '#1F1D1C',
  tabBarBorder: '#2A2725',
  tabBarActive: palette.warmWhite,
  tabBarInactive: palette.mediumGray,
  
  card: '#1F1D1C',
  cardShadow: 'rgba(0, 0, 0, 0.2)',
  
  skeleton: '#2A2725',
  skeletonHighlight: '#333030',
  
  overlay: 'rgba(0, 0, 0, 0.6)',
  glass: palette.glassDark,
  
  statusBar: 'light' as const,
};

export type ThemeColors = typeof lightTheme;
