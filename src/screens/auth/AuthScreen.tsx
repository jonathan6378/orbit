/**
 * Auth Screen - Premium sign-in experience
 * 
 * Google, Apple, Phone OTP options
 * Clean, minimal, emotionally warm
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { signInWithGoogle, signInWithApple } from '@/services/auth';
import { Text, Button } from '@/components/ui';
import { spacing, borderRadius } from '@/theme/spacing';

export function AuthScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { setUser, setLoading, setError } = useAuthStore();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const user = await signInWithGoogle();
      setUser(user);
    } catch (error: any) {
      Alert.alert('Sign-in failed', error.message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setIsSigningIn(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const user = await signInWithApple();
      setUser(user);
    } catch (error: any) {
      Alert.alert('Sign-in failed', error.message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handlePhoneSignIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('PhoneAuth');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={['transparent', colors.backgroundSecondary]}
        style={styles.gradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* Hero section */}
      <Animated.View
        entering={FadeInDown.delay(200).duration(600)}
        style={styles.heroSection}
      >
        <Text style={styles.logo}>○</Text>
        <Text variant="displayMedium" align="center" style={styles.heroTitle}>
          Welcome to{'\n'}Orbit
        </Text>
        <Text
          variant="bodyLarge"
          color={colors.textSecondary}
          align="center"
          style={styles.heroSubtitle}
        >
          Be on their homescreen.{'\n'}Share moments that matter.
        </Text>
      </Animated.View>

      {/* Auth buttons */}
      <Animated.View
        entering={FadeInDown.delay(500).duration(600)}
        style={styles.authSection}
      >
        {/* Google Sign-In */}
        <Pressable
          style={[styles.authButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={handleGoogleSignIn}
          disabled={isSigningIn}
        >
          <Text style={styles.authIcon}>G</Text>
          <Text variant="button" style={{ flex: 1, textAlign: 'center' }}>
            Continue with Google
          </Text>
        </Pressable>

        {/* Apple Sign-In (iOS only) */}
        {Platform.OS === 'ios' && (
          <Pressable
            style={[styles.authButton, { backgroundColor: colors.text }]}
            onPress={handleAppleSignIn}
            disabled={isSigningIn}
          >
            <Text style={[styles.authIcon, { color: colors.textInverse }]}></Text>
            <Text
              variant="button"
              color={colors.textInverse}
              style={{ flex: 1, textAlign: 'center' }}
            >
              Continue with Apple
            </Text>
          </Pressable>
        )}

        {/* Phone OTP */}
        <Pressable
          style={[styles.authButton, { backgroundColor: colors.backgroundTertiary }]}
          onPress={handlePhoneSignIn}
          disabled={isSigningIn}
        >
          <Text style={styles.authIcon}>📱</Text>
          <Text variant="button" style={{ flex: 1, textAlign: 'center' }}>
            Continue with Phone
          </Text>
        </Pressable>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Terms */}
        <Text
          variant="caption"
          color={colors.textTertiary}
          align="center"
          style={styles.terms}
        >
          By continuing, you agree to our Terms of Service{'\n'}and Privacy Policy
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 120,
    paddingBottom: 50,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  logo: {
    fontSize: 56,
    fontWeight: '200',
    marginBottom: 24,
  },
  heroTitle: {
    marginBottom: 12,
  },
  heroSubtitle: {
    maxWidth: 280,
  },
  authSection: {
    paddingHorizontal: spacing.xl,
    gap: 12,
  },
  authButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  authIcon: {
    fontSize: 20,
    width: 28,
  },
  divider: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  dividerLine: {
    width: 40,
    height: 1,
  },
  terms: {
    lineHeight: 16,
  },
});
