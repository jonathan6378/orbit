/**
 * Friends Store - Friend list, groups, streaks management
 */

import { create } from 'zustand';
import { Friendship, FriendGroup, User } from '@/types';

interface FriendsState {
  friends: Friendship[];
  groups: FriendGroup[];
  friendProfiles: Record<string, User>;
  pendingRequests: Friendship[];
  isLoading: boolean;

  // Actions
  setFriends: (friends: Friendship[]) => void;
  setGroups: (groups: FriendGroup[]) => void;
  setFriendProfiles: (profiles: Record<string, User>) => void;
  setPendingRequests: (requests: Friendship[]) => void;
  addFriend: (friendship: Friendship) => void;
  removeFriend: (friendshipId: string) => void;
  updateStreak: (friendshipId: string, streak: number) => void;
  setLoading: (loading: boolean) => void;
}

export const useFriendsStore = create<FriendsState>((set) => ({
  friends: [],
  groups: [],
  friendProfiles: {},
  pendingRequests: [],
  isLoading: false,

  setFriends: (friends) => set({ friends }),
  setGroups: (groups) => set({ groups }),
  setFriendProfiles: (profiles) => set({ friendProfiles: profiles }),
  setPendingRequests: (requests) => set({ pendingRequests: requests }),

  addFriend: (friendship) =>
    set((state) => ({ friends: [...state.friends, friendship] })),

  removeFriend: (friendshipId) =>
    set((state) => ({
      friends: state.friends.filter((f) => f.id !== friendshipId),
    })),

  updateStreak: (friendshipId, streak) =>
    set((state) => ({
      friends: state.friends.map((f) =>
        f.id === friendshipId ? { ...f, streak } : f
      ),
    })),

  setLoading: (isLoading) => set({ isLoading }),
}));
