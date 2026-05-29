/**
 * Authentication Service
 * 
 * Google Sign-In, Apple Sign-In, Phone OTP
 * All flows powered by Firebase Auth
 */

import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { db } from './firebase';
import { User } from '@/types';
import { generateFriendCode } from '@/utils/generators';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId: process.env.GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.GOOGLE_IOS_CLIENT_ID,
});

/**
 * Sign in with Google
 */
export async function signInWithGoogle(): Promise<User> {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const { idToken } = await GoogleSignin.signIn();
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    const result = await auth().signInWithCredential(googleCredential);

    if (result.additionalUserInfo?.isNewUser) {
      return await createUserProfile(result.user);
    }

    return await getUserProfile(result.user.uid);
  } catch (error: any) {
    throw new Error(`Google sign-in failed: ${error.message}`);
  }
}

/**
 * Sign in with Apple
 */
export async function signInWithApple(): Promise<User> {
  try {
    const appleAuthResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
    });

    if (!appleAuthResponse.identityToken) {
      throw new Error('Apple sign-in failed - no identity token');
    }

    const { identityToken, nonce } = appleAuthResponse;
    const appleCredential = auth.AppleAuthProvider.credential(identityToken, nonce);
    const result = await auth().signInWithCredential(appleCredential);

    if (result.additionalUserInfo?.isNewUser) {
      const displayName = appleAuthResponse.fullName
        ? `${appleAuthResponse.fullName.givenName || ''} ${appleAuthResponse.fullName.familyName || ''}`.trim()
        : undefined;
      return await createUserProfile(result.user, displayName);
    }

    return await getUserProfile(result.user.uid);
  } catch (error: any) {
    throw new Error(`Apple sign-in failed: ${error.message}`);
  }
}

/**
 * Send Phone OTP
 */
export async function sendPhoneOTP(phoneNumber: string) {
  try {
    const confirmation = await auth().signInWithPhoneNumber(phoneNumber);
    return confirmation;
  } catch (error: any) {
    throw new Error(`Failed to send OTP: ${error.message}`);
  }
}

/**
 * Verify Phone OTP
 */
export async function verifyPhoneOTP(
  confirmation: any,
  code: string
): Promise<User> {
  try {
    const result = await confirmation.confirm(code);
    if (!result) throw new Error('Invalid OTP');

    const userDoc = await db.collection('users').doc(result.user.uid).get();
    if (!userDoc.exists) {
      return await createUserProfile(result.user);
    }

    return userDoc.data() as User;
  } catch (error: any) {
    throw new Error(`OTP verification failed: ${error.message}`);
  }
}

/**
 * Create new user profile in Firestore
 */
async function createUserProfile(
  firebaseUser: any,
  displayName?: string
): Promise<User> {
  const now = Date.now();
  const friendCode = generateFriendCode();

  const user: User = {
    id: firebaseUser.uid,
    username: '',
    displayName: displayName || firebaseUser.displayName || 'Orbit User',
    profilePhoto: firebaseUser.photoURL || null,
    bio: '',
    relationshipMode: 'single',
    friendCode,
    streakCount: 0,
    isPremium: false,
    premiumPlan: null,
    createdAt: now,
    updatedAt: now,
    lastActive: now,
    notificationToken: null,
    settings: {
      notifications: true,
      haptics: true,
      autoSave: true,
      widgetStyle: 'minimal_square',
      themeMode: 'system',
    },
  };

  await db.collection('users').doc(firebaseUser.uid).set(user);
  return user;
}

/**
 * Get existing user profile
 */
export async function getUserProfile(uid: string): Promise<User> {
  const doc = await db.collection('users').doc(uid).get();
  if (!doc.exists) {
    throw new Error('User profile not found');
  }
  return doc.data() as User;
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  uid: string,
  updates: Partial<User>
): Promise<void> {
  await db.collection('users').doc(uid).update({
    ...updates,
    updatedAt: Date.now(),
  });
}

/**
 * Sign out
 */
export async function signOut(): Promise<void> {
  try {
    await GoogleSignin.signOut();
  } catch {}
  await auth().signOut();
}

/**
 * Check if username is available
 */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  const snapshot = await db
    .collection('users')
    .where('username', '==', username.toLowerCase())
    .get();
  return snapshot.empty;
}
