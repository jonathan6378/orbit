/**
 * Profile Screen - User profile with stats, settings, premium status
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { signOut } from '@/services/auth';
import { Text, Avatar, Card } from '@/components/ui';
import { spacing, borderRadius } from '@/theme/spacing';
import { formatStreak } from '@/utils/generators';

export function ProfileScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { user, logout } = useAuthStore();
  const { themeMode, setThemeMode } = useSettingsStore();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          logout();
        },
      },
    ]);
  };

  const stats = [
    { label: 'Streak', value: formatStreak(user?.streakCount || 0) || '0', emoji: '🔥' },
    { label: 'Friends', value: '12', emoji: '👥' },
    { label: 'Sent', value: '142', emoji: '📸' },
  ];

  const settingsItems = [
    { icon: '🎨', label: 'Appearance', action: () => toggleTheme() },
    { icon: '🔔', label: 'Notifications', action: () => {} },
    { icon: '🔒', label: 'Privacy', action: () => {} },
    { icon: '📱', label: 'Widget Settings', action: () => navigation.navigate('Themes') },
    { icon: '⭐', label: 'Rate Orbit', action: () => {} },
    { icon: '💬', label: 'Support', action: () => {} },
    { icon: '📄', label: 'Terms & Privacy', action: () => {} },
  ];

  const toggleTheme = () => {
    Haptics.selectionAsync();
    const modes: ('light' | 'dark' | 'system')[] = ['system', 'light', 'dark'];
    const currentIndex = modes.indexOf(themeMode);
    setThemeMode(modes[(currentIndex + 1) % 3]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.profileHeader}>
          <Avatar
            uri={user?.profilePhoto}
            name={user?.displayName}
            size={80}
          />
          <Text variant="headingMedium" style={styles.displayName}>
            {user?.displayName || 'Orbit User'}
          </Text>
          {user?.username && (
            <Text variant="bodySmall" color={colors.textSecondary}>
              @{user.username}
            </Text>
          )}
          {user?.bio && (
            <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 4 }}>
              {user.bio}
            </Text>
          )}

          <Pressable
            style={[styles.editButton, { borderColor: colors.border }]}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text variant="labelMedium">Edit Profile</Text>
          </Pressable>
        </Animated.View>

        {/* Stats */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.statsRow}>
          {stats.map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.backgroundSecondary }]}>
              <Text style={{ fontSize: 20 }}>{stat.emoji}</Text>
              <Text variant="headingSmall">{stat.value}</Text>
              <Text variant="caption" color={colors.textSecondary}>
                {stat.label}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Premium CTA */}
        {!user?.isPremium && (
          <Animated.View entering={FadeInDown.delay(300)}>
            <Card
              variant="filled"
              onPress={() => navigation.navigate('Paywall')}
              style={styles.premiumCard}
            >
              <View style={styles.premiumContent}>
                <Text style={{ fontSize: 24 }}>✨</Text>
                <View style={{ flex: 1 }}>
                  <Text variant="headingSmall">Upgrade to Premium</Text>
                  <Text variant="bodySmall" color={colors.textSecondary}>
                    Unlock all widget styles & AI filters
                  </Text>
                </View>
                <Text variant="labelMedium" color={colors.accent}>
                  →
                </Text>
              </View>
            </Card>
          </Animated.View>
        )}

        {/* Settings */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.settingsSection}>
          <Text variant="labelMedium" color={colors.textSecondary} style={styles.sectionTitle}>
            SETTINGS
          </Text>
          {settingsItems.map((item, index) => (
            <Pressable
              key={item.label}
              style={[styles.settingsRow, { borderBottomColor: colors.borderLight }]}
              onPress={item.action}
            >
              <Text style={{ fontSize: 18 }}>{item.icon}</Text>
              <Text variant="bodyMedium" style={{ flex: 1 }}>
                {item.label}
              </Text>
              {item.label === 'Appearance' && (
                <Text variant="caption" color={colors.textSecondary}>
                  {themeMode}
                </Text>
              )}
              <Text color={colors.textTertiary}>›</Text>
            </Pressable>
          ))}
        </Animated.View>

        {/* Sign out */}
        <Pressable style={styles.signOutButton} onPress={handleSignOut}>
          <Text variant="bodyMedium" color="#E85D5D">
            Sign Out
          </Text>
        </Pressable>

        {/* Version */}
        <Text variant="caption" color={colors.textTertiary} align="center" style={styles.version}>
          Orbit v1.0.0 • Made with 💕
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: 70,
    paddingBottom: 100,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  displayName: {
    marginTop: 12,
  },
  editButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: borderRadius.xl,
    gap: 4,
  },
  premiumCard: {
    marginBottom: 24,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  signOutButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  version: {
    marginTop: 24,
  },
});
