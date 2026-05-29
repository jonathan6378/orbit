/**
 * Home Screen - Widget feed, latest memories, emotional core
 * 
 * Shows received photos in a beautiful, cinematic layout
 * Real-time updates, smooth animations
 */

import React, { useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  Image,
  Pressable,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { useWidgetStore } from '@/stores/widgetStore';
import { useFriendsStore } from '@/stores/friendsStore';
import { subscribeToWidgetUpdates, getReceivedContent } from '@/services/widget';
import { Text, Card, Avatar, SkeletonCard } from '@/components/ui';
import { spacing, borderRadius, shadows } from '@/theme/spacing';
import { formatRelativeTime } from '@/utils/generators';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - spacing.xl * 2;

export function HomeScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { receivedContent, latestContent, isLoading, setReceivedContent, setLoading, addReceivedContent } = useWidgetStore();
  const { friendProfiles } = useFriendsStore();
  const [refreshing, setRefreshing] = React.useState(false);

  // Load content
  useEffect(() => {
    if (!user) return;
    loadContent();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToWidgetUpdates(user.id, (content) => {
      addReceivedContent(content);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    });

    return unsubscribe;
  }, [user]);

  const loadContent = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const content = await getReceivedContent(user.id);
      setReceivedContent(content);
    } catch (error) {
      console.error('Failed to load content:', error);
    }
    setLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadContent();
    setRefreshing(false);
  }, []);

  const getSenderName = (senderId: string): string => {
    return friendProfiles[senderId]?.displayName || 'Someone';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <View>
          <Text variant="caption" color={colors.textTertiary}>
            Good {getTimeOfDay()} ✨
          </Text>
          <Text variant="headingLarge">
            {user?.displayName?.split(' ')[0] || 'Hey'}
          </Text>
        </View>
        <Pressable onPress={() => navigation.navigate('Notifications')}>
          <View style={[styles.notifBadge, { backgroundColor: colors.backgroundTertiary }]}>
            <Text style={{ fontSize: 18 }}>🔔</Text>
          </View>
        </Pressable>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.textSecondary}
          />
        }
      >
        {/* Latest Widget Preview */}
        {latestContent && (
          <Animated.View entering={FadeInDown.delay(200).duration(600)}>
            <View style={styles.sectionHeader}>
              <Text variant="labelMedium" color={colors.textSecondary}>
                LATEST ON YOUR WIDGET
              </Text>
            </View>
            <View style={[styles.widgetPreview, { backgroundColor: colors.card }, shadows.lg]}>
              <Image
                source={{ uri: latestContent.imageUrl }}
                style={styles.widgetImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.5)']}
                style={styles.widgetOverlay}
              />
              <View style={styles.widgetInfo}>
                <View style={styles.widgetSender}>
                  <Avatar
                    uri={friendProfiles[latestContent.senderId]?.profilePhoto}
                    name={getSenderName(latestContent.senderId)}
                    size={28}
                  />
                  <Text variant="labelMedium" color="#FFF">
                    {getSenderName(latestContent.senderId)}
                  </Text>
                </View>
                {latestContent.caption && (
                  <Text variant="bodySmall" color="rgba(255,255,255,0.8)">
                    {latestContent.caption}
                  </Text>
                )}
                <Text variant="caption" color="rgba(255,255,255,0.6)">
                  {formatRelativeTime(latestContent.createdAt)}
                </Text>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Empty state */}
        {!isLoading && receivedContent.length === 0 && (
          <Animated.View entering={FadeInDown.delay(300)} style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>💫</Text>
            <Text variant="headingMedium" align="center">
              Your widget is waiting
            </Text>
            <Text
              variant="bodyMedium"
              color={colors.textSecondary}
              align="center"
              style={{ maxWidth: 260 }}
            >
              Add friends and start receiving photos on your homescreen
            </Text>
            <View style={{ height: 16 }} />
            <Pressable
              style={[styles.addFriendBtn, { backgroundColor: colors.text }]}
              onPress={() => navigation.navigate('Friends')}
            >
              <Text variant="button" color={colors.textInverse}>
                Add Friends
              </Text>
            </Pressable>
          </Animated.View>
        )}

        {/* Recent memories */}
        {receivedContent.length > 1 && (
          <View style={styles.recentSection}>
            <Text variant="labelMedium" color={colors.textSecondary}>
              RECENT MEMORIES
            </Text>
            <View style={styles.memoryGrid}>
              {receivedContent.slice(1, 7).map((content, index) => (
                <Animated.View
                  key={content.id}
                  entering={FadeInDown.delay(300 + index * 100)}
                >
                  <Pressable style={styles.memoryCard}>
                    <Image
                      source={{ uri: content.thumbnailUrl }}
                      style={[styles.memoryImage, { borderRadius: borderRadius.xl }]}
                    />
                    <View style={styles.memoryMeta}>
                      <Text variant="caption" color={colors.textSecondary}>
                        {formatRelativeTime(content.createdAt)}
                      </Text>
                    </View>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          </View>
        )}

        {/* Loading state */}
        {isLoading && <SkeletonCard />}

        {/* Daily prompt */}
        <Animated.View entering={FadeInDown.delay(600)}>
          <Card
            variant="filled"
            style={styles.promptCard}
            onPress={() => navigation.navigate('Camera')}
          >
            <Text style={{ fontSize: 24, marginBottom: 8 }}>📸</Text>
            <Text variant="headingSmall">Send today's vibe</Text>
            <Text variant="bodySmall" color={colors.textSecondary}>
              Tap to capture a moment for your people
            </Text>
          </Card>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function getTimeOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
    paddingBottom: spacing.lg,
  },
  notifBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 100,
  },
  sectionHeader: {
    marginBottom: 12,
    marginTop: 8,
  },
  widgetPreview: {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    borderRadius: borderRadius['3xl'],
    overflow: 'hidden',
    marginBottom: 24,
  },
  widgetImage: {
    width: '100%',
    height: '100%',
  },
  widgetOverlay: {
    ...StyleSheet.absoluteFillObject,
    top: '50%',
  },
  widgetInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    gap: 4,
  },
  widgetSender: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  addFriendBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: borderRadius.xl,
  },
  recentSection: {
    marginBottom: 24,
    gap: 12,
  },
  memoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memoryCard: {
    width: (CARD_WIDTH - 16) / 3,
    aspectRatio: 1,
  },
  memoryImage: {
    width: '100%',
    height: '100%',
  },
  memoryMeta: {
    position: 'absolute',
    bottom: 6,
    left: 6,
  },
  promptCard: {
    marginBottom: 24,
  },
});
