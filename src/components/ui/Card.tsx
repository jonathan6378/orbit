/**
 * Premium Card Component
 * 
 * Soft shadows, rounded corners, elegant surfaces
 */

import React from 'react';
import { View, ViewStyle, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { borderRadius, spacing, shadows } from '@/theme/spacing';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled' | 'glass';
  padding?: keyof typeof spacing;
  radius?: keyof typeof borderRadius;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Card({
  children,
  variant = 'elevated',
  padding = 'lg',
  radius = '2xl',
  onPress,
  style,
}: CardProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (onPress) {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
    }
  };

  const handlePressOut = () => {
    if (onPress) {
      scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    }
  };

  const getCardStyle = (): ViewStyle => {
    const base: ViewStyle = {
      padding: spacing[padding],
      borderRadius: borderRadius[radius],
      overflow: 'hidden',
    };

    switch (variant) {
      case 'elevated':
        base.backgroundColor = colors.card;
        Object.assign(base, shadows.md);
        break;
      case 'outlined':
        base.backgroundColor = colors.surface;
        base.borderWidth = 1;
        base.borderColor = colors.border;
        break;
      case 'filled':
        base.backgroundColor = colors.backgroundSecondary;
        break;
      case 'glass':
        base.backgroundColor = colors.glass;
        base.borderWidth = 1;
        base.borderColor = 'rgba(255,255,255,0.2)';
        break;
    }

    return base;
  };

  if (onPress) {
    return (
      <AnimatedPressable
        style={[getCardStyle(), animatedStyle, style]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={[getCardStyle(), style]}>{children}</View>;
}
