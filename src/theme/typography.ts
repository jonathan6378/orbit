/**
 * Orbit Typography System
 * 
 * Editorial, premium, elegant feel
 * Large headings, tiny subtle secondary text
 */

import { Platform, TextStyle } from 'react-native';

const fontFamily = Platform.select({
  ios: 'Inter',
  android: 'Inter',
  default: 'Inter',
});

export const fontWeights = {
  regular: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semibold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
};

export const typography = {
  // Display - Hero text, onboarding headings
  displayLarge: {
    fontFamily,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: fontWeights.bold,
    letterSpacing: -1.2,
  } as TextStyle,

  displayMedium: {
    fontFamily,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: fontWeights.bold,
    letterSpacing: -0.8,
  } as TextStyle,

  displaySmall: {
    fontFamily,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.6,
  } as TextStyle,

  // Headings
  headingLarge: {
    fontFamily,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.4,
  } as TextStyle,

  headingMedium: {
    fontFamily,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.3,
  } as TextStyle,

  headingSmall: {
    fontFamily,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: fontWeights.medium,
    letterSpacing: -0.2,
  } as TextStyle,

  // Body
  bodyLarge: {
    fontFamily,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.regular,
    letterSpacing: -0.1,
  } as TextStyle,

  bodyMedium: {
    fontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
    letterSpacing: 0,
  } as TextStyle,

  bodySmall: {
    fontFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.1,
  } as TextStyle,

  // Labels & Captions
  labelLarge: {
    fontFamily,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.1,
  } as TextStyle,

  labelMedium: {
    fontFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.2,
  } as TextStyle,

  labelSmall: {
    fontFamily,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.3,
  } as TextStyle,

  // Caption - tiny subtle text
  caption: {
    fontFamily,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeights.regular,
    letterSpacing: 0.2,
  } as TextStyle,

  // Button text
  button: {
    fontFamily,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.1,
  } as TextStyle,

  buttonSmall: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeights.medium,
    letterSpacing: 0,
  } as TextStyle,
} as const;

export type TypographyVariant = keyof typeof typography;
