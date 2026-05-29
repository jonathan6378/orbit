/**
 * Friends Screen - Beautiful friend list with streaks, groups, invites
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { useFriendsStore } from '@/stores/friendsStore';
import { getFriends, getPendingRequests, generateInviteLink } from '@/services/friends';
import { Text, Avatar, Card, Input, Button, SkeletonList } from '@/components/ui';
import { spacing, borderRadius } from '@/theme/spacing';
import { formatStreak } from '@/utils/generators';

export function FriendsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { friends, pendingRequests, friendProfiles, setFriends, setPendingRequests, isLoading, setLoading } = useFriendsStore();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [friendsList, pending] = await Promise.all([
        getFriends(user.id),
        getPendingRequests(user.id),
      ]);
      setFriends(friendsList);
      setPendingRequests(pending);
    } catch (error) {
      console.error('Failed to load friends:', error);
    }
    setLoading(false);
  };

  const handleShareInvite = async () => {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const link = generateInviteLink(user.friendCode);
    await Share.share({
      message: `Join me on Orbit! Be on my homescreen 💫\n\nUse my code: ${user.friendCode}\n\n${link}`,
    });
  };

  const getFriendProfile = (friendship: any) => {
    if (!user) return null;
    const friendId = friendship.users.find((id: string) => id !== user.id);
    return friendProfiles[friendId || ''];
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headingLarge">Friends</Text>
        <Pressable
          style={[styles.addButton, { backgroundColor: colors.text }]}
          onPress={() => navigation.navigate('AddFriend')}
        >
          <Text variant="labelMedium" color={colors.textInverse}>
            + Add
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Your friend code */}
        <Animated.View entering={FadeInDown.delay(100)}>
          <Card variant="filled" style={styles.inviteCard}>
            <View style={styles.inviteContent}>
              <View style={{ flex: 1 }}>
                <Text variant="labelMedium" color={colors.textSecondary}>
                  YOUR FRIEND CODE
                </Text>
                <Text variant="headingMedium" style={styles.friendCode}>
                  {user?.friendCode || '------'}
                </Text>
              </View>
              <Button
                title="Share"
                variant="primary"
                size="sm"
                onPress={handleShareInvite}
              />
            </View>
          </Card>
        </Animated.View>

        {/* Search */}
        <Input
          placeholder="Search friends..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          containerStyle={styles.searchInput}
        />

        {/* Pending requests */}
        {pendingRequests.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200)}>
            <Text variant="labelMedium" color={colors.textSecondary} style={styles.sectionTitle}>
              PENDING REQUESTS ({pendingRequests.length})
            </Text>
            {pendingRequests.map((request) => {
              const profile = getFriendProfile(request);
              return (
                <View key={request.id} style={[styles.friendRow, { borderBottomColor: colors.borderLight }]}>
                  <Avatar
                    uri={profile?.profilePhoto}
                    name={profile?.displayName}
                    size={44}
                  />
                  <View style={styles.friendInfo}>
                    <Text variant="bodyMedium">
                      {profile?.displayName || 'Unknown'}
                    </Text>
                    <Text variant="caption" color={colors.textSecondary}>
                      Wants to connect
                    </Text>
                  </View>
                  <Button title="Accept" size="sm" variant="primary" onPress={() => {}} />
                </View>
              );
            })}
          </Animated.View>
        )}

        {/* Friends list */}
        {isLoading ? (
          <SkeletonList count={5} />
        ) : (
          <Animated.View entering={FadeInDown.delay(300)}>
            <Text variant="labelMedium" color={colors.textSecondary} style={styles.sectionTitle}>
              YOUR PEOPLE ({friends.length})
            </Text>
            {friends.map((friendship, index) => {
              const profile = getFriendProfile(friendship);
              return (
                <Animated.View
                  key={friendship.id}
                  entering={FadeInDown.delay(300 + index * 50)}
                >
                  <Pressable
                    style={[styles.friendRow, { borderBottomColor: colors.borderLight }]}
                    onPress={() => navigation.navigate('Camera', { recipientId: profile?.id })}
                  >
                    <Avatar
                      uri={profile?.profilePhoto}
                      name={profile?.displayName}
                      size={44}
                      showBorder={friendship.type === 'couple'}
                      borderColor={colors.accent}
                    />
                    <View style={styles.friendInfo}>
                      <View style={styles.friendNameRow}>
                        <Text variant="bodyMedium">
                          {profile?.displayName || 'Friend'}
                        </Text>
                        {friendship.type === 'couple' && (
                          <Text style={{ fontSize: 12, marginLeft: 4 }}>💕</Text>
                        )}
                        {friendship.type === 'bestfriend' && (
                          <Text style={{ fontSize: 12, marginLeft: 4 }}>⭐</Text>
                        )}
                      </View>
                      <Text variant="caption" color={colors.textSecondary}>
                        {friendship.streak > 0
                          ? formatStreak(friendship.streak)
                          : 'Tap to send a photo'}
                      </Text>
                    </View>
                    <View style={styles.sendIcon}>
                      <Text style={{ fontSize: 16 }}>📸</Text>
                    </View>
                  </Pressable>
                </Animated.View>
              );
            })}

            {friends.length === 0 && (
              <View style={styles.emptyFriends}>
                <Text style={{ fontSize: 40, marginBottom: 12 }}>👋</Text>
                <Text variant="bodyMedium" color={colors.textSecondary} align="center">
                  Share your friend code to start{'\n'}connecting with people
                </Text>
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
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
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 100,
  },
  inviteCard: {
    marginBottom: 16,
  },
  inviteContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  friendCode: {
    letterSpacing: 3,
    marginTop: 4,
  },
  searchInput: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 12,
    marginTop: 8,
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  friendInfo: {
    flex: 1,
    gap: 2,
  },
  friendNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sendIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyFriends: {
    alignItems: 'center',
    paddingVertical: 40,
  },
});
