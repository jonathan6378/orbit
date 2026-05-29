/**
 * Premium Typography Component
 * 
 * Elegant, editorial text with proper hierarchy
 */

import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { TypographyVariant, typography } from '@/theme/typography';

interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
  opacity?: number;
}

export function Text({
  variant = 'bodyMedium',
  color,
  align,
  opacity,
  style,
  children,
  ...props
}: TextProps) {
  const { colors } = useTheme();

  return (
    <RNText
      style={[
        typography[variant],
        {
          color: color || colors.text,
          textAlign: align,
          opacity,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}

// Convenience variants
export function Heading({
  children,
  ...props
}: Omit<TextProps, 'variant'> & { variant?: 'displayLarge' | 'displayMedium' | 'displaySmall' | 'headingLarge' | 'headingMedium' | 'headingSmall' }) {
  return (
    <Text variant={props.variant || 'headingLarge'} {...props}>
      {children}
    </Text>
  );
}

export function Caption({ children, ...props }: Omit<TextProps, 'variant'>) {
  const { colors } = useTheme();
  return (
    <Text variant="caption" color={colors.textSecondary} {...props}>
      {children}
    </Text>
  );
}

export function Label({ children, ...props }: Omit<TextProps, 'variant'>) {
  return (
    <Text variant="labelMedium" {...props}>
      {children}
    </Text>
  );
}
