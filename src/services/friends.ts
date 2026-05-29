/**
 * Friends Service - Manage friendships, groups, and streaks
 */

import { db } from './firebase';
import { Friendship, FriendGroup, FriendshipType, User } from '@/types';
import firestore from '@react-native-firebase/firestore';

/**
 * Send a friend request
 */
export async function sendFriendRequest(
  currentUserId: string,
  targetUserId: string,
  type: FriendshipType = 'friend'
): Promise<Friendship> {
  const now = Date.now();
  const friendshipId = [currentUserId, targetUserId].sort().join('_');

  const friendship: Friendship = {
    id: friendshipId,
    users: [currentUserId, targetUserId] as [string, string],
    type,
    streak: 0,
    lastInteraction: now,
    createdAt: now,
    status: 'pending',
    initiator: currentUserId,
  };

  await db.collection('friendships').doc(friendshipId).set(friendship);
  return friendship;
}

/**
 * Accept a friend request
 */
export async function acceptFriendRequest(friendshipId: string): Promise<void> {
  await db.collection('friendships').doc(friendshipId).update({
    status: 'active',
  });
}

/**
 * Find user by friend code
 */
export async function findUserByFriendCode(code: string): Promise<User | null> {
  const snapshot = await db
    .collection('users')
    .where('friendCode', '==', code.toUpperCase())
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  return snapshot.docs[0].data() as User;
}

/**
 * Get all friends for a user
 */
export async function getFriends(userId: string): Promise<Friendship[]> {
  const snapshot = await db
    .collection('friendships')
    .where('users', 'array-contains', userId)
    .where('status', '==', 'active')
    .get();

  return snapshot.docs.map((doc) => doc.data() as Friendship);
}

/**
 * Get pending friend requests
 */
export async function getPendingRequests(userId: string): Promise<Friendship[]> {
  const snapshot = await db
    .collection('friendships')
    .where('users', 'array-contains', userId)
    .where('status', '==', 'pending')
    .get();

  return snapshot.docs
    .map((doc) => doc.data() as Friendship)
    .filter((f) => f.initiator !== userId);
}

/**
 * Update friendship type (e.g., friend → bestfriend or couple)
 */
export async function updateFriendshipType(
  friendshipId: string,
  type: FriendshipType
): Promise<void> {
  await db.collection('friendships').doc(friendshipId).update({ type });
}

/**
 * Block a user
 */
export async function blockUser(
  currentUserId: string,
  targetUserId: string
): Promise<void> {
  const friendshipId = [currentUserId, targetUserId].sort().join('_');
  await db.collection('friendships').doc(friendshipId).update({
    status: 'blocked',
  });

  // Add to blocked list
  await db.collection('users').doc(currentUserId).update({
    blockedUsers: firestore.FieldValue.arrayUnion(targetUserId),
  });
}

/**
 * Create a friend group
 */
export async function createGroup(
  adminId: string,
  name: string,
  emoji: string,
  memberIds: string[]
): Promise<FriendGroup> {
  const groupRef = db.collection('groups').doc();
  const now = Date.now();

  const group: FriendGroup = {
    id: groupRef.id,
    name,
    emoji,
    members: [adminId, ...memberIds],
    admin: adminId,
    createdAt: now,
    maxMembers: 10,
  };

  await groupRef.set(group);
  return group;
}

/**
 * Get user's groups
 */
export async function getUserGroups(userId: string): Promise<FriendGroup[]> {
  const snapshot = await db
    .collection('groups')
    .where('members', 'array-contains', userId)
    .get();

  return snapshot.docs.map((doc) => doc.data() as FriendGroup);
}

/**
 * Update streak for a friendship
 */
export async function updateStreak(friendshipId: string): Promise<number> {
  const doc = await db.collection('friendships').doc(friendshipId).get();
  const friendship = doc.data() as Friendship;

  const lastInteraction = friendship.lastInteraction;
  const now = Date.now();
  const hoursSinceLastInteraction = (now - lastInteraction) / (1000 * 60 * 60);

  let newStreak = friendship.streak;

  if (hoursSinceLastInteraction <= 24) {
    // Within 24 hours - increment streak
    newStreak += 1;
  } else if (hoursSinceLastInteraction > 48) {
    // More than 48 hours - reset streak
    newStreak = 1;
  }

  await db.collection('friendships').doc(friendshipId).update({
    streak: newStreak,
    lastInteraction: now,
  });

  return newStreak;
}

/**
 * Generate invite link
 */
export function generateInviteLink(friendCode: string): string {
  return `https://orbit.app/invite/${friendCode}`;
}
