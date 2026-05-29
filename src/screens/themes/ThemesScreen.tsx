/**
 * Themes Screen - Widget style marketplace
 * 
 * Beautiful grid of widget previews with premium badges
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  Image,
} from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Text, Card } from '@/components/ui';
import { WIDGET_THEMES } from '@/constants/widgets';
import { spacing, borderRadius, shadows } from '@/theme/spacing';
import { WidgetStyle } from '@/types';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - spacing.xl * 2 - 12) / 2;

export function ThemesScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { widgetStyle, setWidgetStyle } = useSettingsStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'minimal', label: 'Minimal' },
    { id: 'romantic', label: 'Romantic' },
    { id: 'retro', label: 'Retro' },
    { id: 'artistic', label: 'Artistic' },
  ];

  const filteredThemes = selectedCategory === 'all'
    ? WIDGET_THEMES
    : WIDGET_THEMES.filter((t) => t.category === selectedCategory);

  const handleSelectTheme = (theme: typeof WIDGET_THEMES[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (theme.isPremium && !user?.isPremium) {
      navigation.navigate('Paywall');
      return;
    }
    setWidgetStyle(theme.id);
  };

  const getWidgetPreviewColors = (id: WidgetStyle): [string, string] => {
    const previewColors: Record<string, [string, string]> = {
      minimal_square: ['#F7F5F2', '#E8E5E0'],
      polaroid: ['#FFFDF8', '#F0EDE8'],
      couples: ['#FFF0ED', '#F3EEFF'],
      circular: ['#EDF5FF', '#D4E8FF'],
      glass: ['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.2)'],
      retro_film: ['#2A2725', '#1A1715'],
      black_minimal: ['#1A1715', '#0D0B0A'],
      pinterest_moodboard: ['#F3EEFF', '#FFF5ED'],
    };
    return previewColors[id] || ['#F7F5F2', '#E8E5E0'];
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headingLarge">Widget Styles</Text>
        <Text variant="bodySmall" color={colors.textSecondary}>
          Choose your aesthetic
        </Text>
      </View>

      {/* Category tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === cat.id
                    ? colors.text
                    : colors.backgroundTertiary,
              },
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedCategory(cat.id);
            }}
          >
            <Text
              variant="labelMedium"
              color={selectedCategory === cat.id ? colors.textInverse : colors.textSecondary}
            >
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Theme grid */}
      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {filteredThemes.map((theme, index) => {
          const isSelected = widgetStyle === theme.id;
          const [color1, color2] = getWidgetPreviewColors(theme.id);

          return (
            <Animated.View
              key={theme.id}
              entering={FadeInDown.delay(index * 80).duration(400)}
            >
              <Pressable
                style={[
                  styles.themeCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isSelected ? colors.text : 'transparent',
                    borderWidth: isSelected ? 2 : 0,
                  },
                  shadows.md,
                ]}
                onPress={() => handleSelectTheme(theme)}
              >
                {/* Widget preview */}
                <View
                  style={[
                    styles.widgetPreview,
                    { backgroundColor: color1 },
                  ]}
                >
                  {/* Simulated widget content */}
                  <View style={[styles.previewInner, { backgroundColor: color2 }]}>
                    <Text style={{ fontSize: 20 }}>
                      {theme.id === 'couples' ? '💕' : '📷'}
                    </Text>
                  </View>

                  {/* Premium badge */}
                  {theme.isPremium && (
                    <View style={[styles.premiumBadge, { backgroundColor: colors.accent }]}>
                      <Text variant="labelSmall" color="#FFF">
                        PRO
                      </Text>
                    </View>
                  )}

                  {/* Selected checkmark */}
                  {isSelected && (
                    <Animated.View entering={ZoomIn} style={styles.selectedBadge}>
                      <Text style={{ fontSize: 14 }}>✓</Text>
                    </Animated.View>
                  )}
                </View>

                {/* Theme info */}
                <View style={styles.themeInfo}>
                  <Text variant="labelMedium">{theme.name}</Text>
                  <Text variant="caption" color={colors.textSecondary}>
                    {theme.description}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
    paddingBottom: spacing.md,
    gap: 4,
  },
  categories: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.xl,
    gap: 12,
    paddingBottom: 100,
  },
  themeCard: {
    width: CARD_SIZE,
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
  },
  widgetPreview: {
    width: '100%',
    height: CARD_SIZE * 0.8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  previewInner: {
    width: '60%',
    height: '60%',
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4CAF8B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeInfo: {
    padding: 12,
    gap: 2,
  },
});
