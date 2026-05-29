/**
 * Paywall Screen - Premium, elegant, emotional subscription UI
 * 
 * Inspired by Spotify Premium, Notion AI, Apple subscriptions
 * Soft gradients, animated previews, feature comparisons
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  Alert,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { createSubscription } from '@/services/payments';
import { Text, Button } from '@/components/ui';
import { PLANS } from '@/constants/plans';
import { PremiumPlan } from '@/types';
import { spacing, borderRadius, shadows } from '@/theme/spacing';

const { width } = Dimensions.get('window');

export function PaywallScreen({ navigation }: any) {
  const { colors, isDark } = useTheme();
  const { user, setUser } = useAuthStore();
  const [selectedPlan, setSelectedPlan] = useState<PremiumPlan>('couple');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = async () => {
    if (!user) return;
    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    try {
      const result = await createSubscription(
        user.id,
        selectedPlan,
        undefined,
        user.displayName
      );

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setUser({ ...user, isPremium: true, premiumPlan: selectedPlan });
        Alert.alert('Welcome to Premium! ✨', 'All features are now unlocked.', [
          { text: 'Amazing!', onPress: () => navigation.goBack() },
        ]);
      } else {
        if (result.error !== 'Payment cancelled') {
          Alert.alert('Payment Failed', result.error || 'Please try again');
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }

    setIsProcessing(false);
  };

  const premiumFeatures = [
    { emoji: '🎨', text: 'All widget styles' },
    { emoji: '✨', text: 'AI photo filters' },
    { emoji: '🖼️', text: 'Custom backgrounds' },
    { emoji: '💫', text: 'Premium stickers' },
    { emoji: '🚀', text: 'Priority delivery' },
    { emoji: '💝', text: 'Couple exclusives' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background gradient */}
      <LinearGradient
        colors={isDark
          ? ['#1A1715', '#2A2020', '#1A1715']
          : ['#FAFAF8', '#FFF0ED', '#F3EEFF']
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Close button */}
      <Pressable style={styles.closeButton} onPress={() => navigation.goBack()}>
        <Text variant="bodyMedium" color={colors.textSecondary}>
          ✕
        </Text>
      </Pressable>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.hero}>
          <Text style={styles.heroEmoji}>✨</Text>
          <Text variant="displayMedium" align="center">
            Unlock the{'\n'}full experience
          </Text>
          <Text
            variant="bodyLarge"
            color={colors.textSecondary}
            align="center"
            style={{ maxWidth: 280 }}
          >
            Premium widgets, AI magic, and so much more
          </Text>
        </Animated.View>

        {/* Features */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.features}>
          {premiumFeatures.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <Text style={{ fontSize: 18 }}>{feature.emoji}</Text>
              <Text variant="bodyMedium">{feature.text}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Plan selector */}
        <Animated.View entering={FadeInDown.delay(600)} style={styles.plans}>
          {PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <Pressable
                key={plan.id}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: isSelected
                      ? isDark ? '#2A2725' : colors.surface
                      : 'transparent',
                    borderColor: isSelected ? colors.text : colors.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                  isSelected && shadows.md,
                ]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedPlan(plan.id);
                }}
              >
                {plan.popular && (
                  <View style={[styles.popularBadge, { backgroundColor: colors.accent }]}>
                    <Text variant="labelSmall" color="#FFF">
                      BEST VALUE
                    </Text>
                  </View>
                )}
                <Text variant="headingSmall">{plan.name}</Text>
                <View style={styles.priceRow}>
                  <Text variant="displaySmall">₹{plan.price}</Text>
                  <Text variant="bodySmall" color={colors.textSecondary}>
                    /{plan.period}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </Animated.View>

        {/* CTA */}
        <Animated.View entering={FadeInDown.delay(800)} style={styles.ctaSection}>
          <Button
            title={isProcessing ? 'Processing...' : 'Subscribe Now'}
            onPress={handleSubscribe}
            loading={isProcessing}
            variant="primary"
            size="lg"
            fullWidth
          />
          <Text
            variant="caption"
            color={colors.textTertiary}
            align="center"
            style={styles.terms}
          >
            Cancel anytime • Secure payment via Razorpay{'\n'}
            Supports UPI, Cards, Wallets & Netbanking
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 56,
    right: 20,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: 100,
    paddingBottom: 50,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 12,
  },
  heroEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  features: {
    marginBottom: 32,
    gap: 14,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  plans: {
    gap: 12,
    marginBottom: 32,
  },
  planCard: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: borderRadius.xl,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 4,
  },
  ctaSection: {
    gap: 12,
  },
  terms: {
    marginTop: 4,
    lineHeight: 16,
  },
});
