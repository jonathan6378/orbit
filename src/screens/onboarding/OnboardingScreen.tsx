/**
 * Onboarding Screen - Cinematic, emotional, premium intro
 * 
 * Screens: Intro → Product messaging → Widget demo → First photo
 */

import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  FlatList,
  Image,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useSettingsStore } from '@/stores/settingsStore';
import { Text, Button } from '@/components/ui';
import { spacing } from '@/theme/spacing';

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  gradient: [string, string];
}

const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    emoji: '💫',
    title: 'Be on their\nhomescreen',
    subtitle: 'Send live photos that appear directly on your bestie\'s homescreen widget. No apps to open.',
    gradient: ['#FFF0ED', '#F3EEFF'],
  },
  {
    id: '2',
    emoji: '📸',
    title: 'Capture the\nmoment',
    subtitle: 'Snap a photo, add doodles, stickers, or AI filters. Make every memory feel cinematic.',
    gradient: ['#EDF5FF', '#FFF5ED'],
  },
  {
    id: '3',
    emoji: '💕',
    title: 'Stay connected\nalways',
    subtitle: 'Couples, best friends, your inner circle. Build streaks and share daily vibes.',
    gradient: ['#F3EEFF', '#FFF0ED'],
  },
  {
    id: '4',
    emoji: '✨',
    title: 'Make it\nyours',
    subtitle: 'Choose from beautiful widget styles. Minimal, polaroid, glass, retro — your aesthetic, your homescreen.',
    gradient: ['#FFF5ED', '#EDF5FF'],
  },
];

export function OnboardingScreen() {
  const { colors } = useTheme();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      completeOnboarding();
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    completeOnboarding();
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
    <View style={[styles.slide, { width }]}>
      <LinearGradient
        colors={item.gradient}
        style={styles.gradientBg}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.slideContent}>
        <Text style={styles.emoji}>{item.emoji}</Text>
        <Text
          variant="displayLarge"
          align="center"
          style={styles.title}
        >
          {item.title}
        </Text>
        <Text
          variant="bodyLarge"
          color={colors.textSecondary}
          align="center"
          style={styles.subtitle}
        >
          {item.subtitle}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Skip button */}
      <Pressable style={styles.skipButton} onPress={handleSkip}>
        <Text variant="labelMedium" color={colors.textSecondary}>
          Skip
        </Text>
      </Pressable>

      {/* Slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      {/* Bottom section */}
      <View style={styles.bottomSection}>
        {/* Page indicators */}
        <View style={styles.indicators}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                {
                  backgroundColor:
                    index === currentIndex ? colors.text : colors.border,
                  width: index === currentIndex ? 24 : 6,
                },
              ]}
            />
          ))}
        </View>

        {/* CTA Button */}
        <Button
          title={currentIndex === SLIDES.length - 1 ? "Let's go ✨" : 'Next'}
          onPress={handleNext}
          variant="primary"
          size="lg"
          fullWidth
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
    padding: 8,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
  },
  slideContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 32,
  },
  title: {
    marginBottom: 16,
  },
  subtitle: {
    maxWidth: 300,
  },
  bottomSection: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 50,
    gap: 24,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  indicator: {
    height: 6,
    borderRadius: 3,
  },
});
