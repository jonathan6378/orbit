/**
 * Premium Avatar Component
 * 
 * Smooth, rounded avatars with status indicators and loading states
 */

import React from 'react';
import { View, Image, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Text } from './Text';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  showBorder?: boolean;
  borderColor?: string;
  showStatus?: boolean;
  isOnline?: boolean;
  style?: ViewStyle;
}

export function Avatar({
  uri,
  name,
  size = 48,
  showBorder = false,
  borderColor,
  showStatus = false,
  isOnline = false,
  style,
}: AvatarProps) {
  const { colors } = useTheme();

  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : '?';

  const containerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    overflow: 'hidden',
    backgroundColor: colors.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    ...(showBorder && {
      borderWidth: 2,
      borderColor: borderColor || colors.accent,
    }),
  };

  return (
    <View style={[containerStyle, style]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size }}
          resizeMode="cover"
        />
      ) : (
        <Text
          variant="labelLarge"
          color={colors.textSecondary}
          style={{ fontSize: size * 0.35 }}
        >
          {initials}
        </Text>
      )}
      {showStatus && (
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: isOnline ? '#4CAF8B' : colors.gray,
              borderColor: colors.surface,
              width: size * 0.25,
              height: size * 0.25,
              borderRadius: size * 0.125,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});
