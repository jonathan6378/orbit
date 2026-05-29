/**
 * Core Type Definitions for Orbit
 */

// ─── User ────────────────────────────────────────────────────
export interface User {
  id: string;
  username: string;
  displayName: string;
  profilePhoto: string | null;
  bio: string;
  relationshipMode: RelationshipMode;
  friendCode: string;
  streakCount: number;
  isPremium: boolean;
  premiumPlan: PremiumPlan | null;
  createdAt: number;
  updatedAt: number;
  lastActive: number;
  notificationToken: string | null;
  settings: UserSettings;
}

export type RelationshipMode = 'single' | 'couple' | 'bestfriend' | 'group';

export interface UserSettings {
  notifications: boolean;
  haptics: boolean;
  autoSave: boolean;
  widgetStyle: WidgetStyle;
  themeMode: 'light' | 'dark' | 'system';
}

// ─── Friends ─────────────────────────────────────────────────
export interface Friendship {
  id: string;
  users: [string, string];
  type: FriendshipType;
  streak: number;
  lastInteraction: number;
  createdAt: number;
  status: 'pending' | 'active' | 'blocked';
  initiator: string;
}

export type FriendshipType = 'friend' | 'bestfriend' | 'couple';

export interface FriendGroup {
  id: string;
  name: string;
  emoji: string;
  members: string[];
  admin: string;
  createdAt: number;
  maxMembers: number;
}

// ─── Widget & Content ────────────────────────────────────────
export interface WidgetContent {
  id: string;
  senderId: string;
  recipientId: string;
  groupId?: string;
  type: ContentType;
  imageUrl: string;
  thumbnailUrl: string;
  caption?: string;
  doodleData?: string;
  stickers?: Sticker[];
  filter?: AIFilter;
  createdAt: number;
  expiresAt?: number;
  seen: boolean;
  reactions: Reaction[];
}

export type ContentType = 'photo' | 'doodle' | 'gif' | 'ai_enhanced' | 'sticker';

export interface Sticker {
  id: string;
  url: string;
  position: { x: number; y: number };
  scale: number;
  rotation: number;
}

export interface Reaction {
  userId: string;
  emoji: string;
  createdAt: number;
}

// ─── Widget Styles ───────────────────────────────────────────
export type WidgetStyle =
  | 'minimal_square'
  | 'polaroid'
  | 'couples'
  | 'circular'
  | 'glass'
  | 'retro_film'
  | 'black_minimal'
  | 'pinterest_moodboard';

export interface WidgetTheme {
  id: WidgetStyle;
  name: string;
  description: string;
  preview: string;
  isPremium: boolean;
  category: 'minimal' | 'romantic' | 'retro' | 'artistic';
}

// ─── AI Features ─────────────────────────────────────────────
export type AIFilter =
  | 'cartoon'
  | 'anime'
  | 'sketch'
  | 'ghibli'
  | 'retro_film'
  | 'cinematic'
  | 'watercolor'
  | 'cyberpunk'
  | 'dreamy'
  | 'enhancement';

export interface AIPrompt {
  id: string;
  text: string;
  emoji: string;
  category: 'romantic' | 'friendship' | 'fun' | 'creative';
}

// ─── Notifications ───────────────────────────────────────────
export interface OrbitNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, string>;
  read: boolean;
  createdAt: number;
}

export type NotificationType =
  | 'new_photo'
  | 'friend_request'
  | 'streak_reminder'
  | 'daily_prompt'
  | 'reaction'
  | 'group_invite';

// ─── Payments ────────────────────────────────────────────────
export type PremiumPlan = 'monthly' | 'couple' | 'annual';

export interface Subscription {
  id: string;
  userId: string;
  plan: PremiumPlan;
  status: 'active' | 'cancelled' | 'expired';
  razorpaySubscriptionId: string;
  startDate: number;
  endDate: number;
  autoRenew: boolean;
}

export interface PlanDetails {
  id: PremiumPlan;
  name: string;
  price: number;
  currency: string;
  period: string;
  features: string[];
  popular?: boolean;
}

// ─── Onboarding ──────────────────────────────────────────────
export interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  animation?: string;
  image?: string;
}

// ─── Navigation ──────────────────────────────────────────────
export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  Camera: undefined;
  PhotoPreview: { uri: string; recipientId?: string };
  Profile: { userId: string };
  EditProfile: undefined;
  Settings: undefined;
  Friends: undefined;
  AddFriend: undefined;
  GroupCreate: undefined;
  GroupDetail: { groupId: string };
  WidgetThemes: undefined;
  Paywall: undefined;
  Notifications: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Camera: undefined;
  Friends: undefined;
  Themes: undefined;
  Profile: undefined;
};
