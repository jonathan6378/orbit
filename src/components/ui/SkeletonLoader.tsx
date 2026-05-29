/**
 * Skeleton Loader - Premium shimmer loading states
 */

import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { borderRadius } from '@/theme/spacing';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  radius?: keyof typeof borderRadius;
  style?: ViewStyle;
}

export function SkeletonLoader({
  width = '100%',
  height = 20,
  radius = 'md',
  style,
}: SkeletonProps) {
  const { colors } = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 1], [0.4, 0.8]),
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius: borderRadius[radius],
          backgroundColor: colors.skeleton,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

// Preset skeleton layouts
export function SkeletonCard() {
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <SkeletonLoader height={200} radius="2xl" />
      <SkeletonLoader width="60%" height={16} />
      <SkeletonLoader width="40%" height={12} />
    </View>
  );
}

export function SkeletonAvatar({ size = 48 }: { size?: number }) {
  return <SkeletonLoader width={size} height={size} radius="full" />;
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={{ gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <SkeletonAvatar />
          <View style={{ flex: 1, gap: 6 }}>
            <SkeletonLoader width="70%" height={14} />
            <SkeletonLoader width="40%" height={10} />
          </View>
        </View>
      ))}
    </View>
  );
}
