/**
 * Push Notification Service
 * 
 * Firebase Cloud Messaging setup and handling
 */

import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { db } from './firebase';

/**
 * Request notification permissions and get FCM token
 */
export async function requestNotificationPermissions(): Promise<string | null> {
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      const token = await messaging().getToken();
      return token;
    }
    return null;
  } catch (error) {
    console.error('Notification permission error:', error);
    return null;
  }
}

/**
 * Save FCM token to user's document
 */
export async function saveFCMToken(userId: string, token: string): Promise<void> {
  await db.collection('users').doc(userId).update({
    notificationToken: token,
    [`tokens.${Platform.OS}`]: token,
  });
}

/**
 * Listen for token refresh
 */
export function onTokenRefresh(userId: string): () => void {
  return messaging().onTokenRefresh(async (token) => {
    await saveFCMToken(userId, token);
  });
}

/**
 * Handle foreground notifications
 */
export function onForegroundNotification(
  handler: (notification: any) => void
): () => void {
  return messaging().onMessage(async (remoteMessage) => {
    handler(remoteMessage);
  });
}

/**
 * Handle notification opened from background
 */
export function onNotificationOpened(
  handler: (notification: any) => void
): () => void {
  return messaging().onNotificationOpenedApp((remoteMessage) => {
    handler(remoteMessage);
  });
}

/**
 * Check if app was opened from a notification (killed state)
 */
export async function getInitialNotification(): Promise<any | null> {
  return messaging().getInitialNotification();
}

/**
 * Subscribe to topic (for broadcast notifications)
 */
export async function subscribeToTopic(topic: string): Promise<void> {
  await messaging().subscribeToTopic(topic);
}

/**
 * Unsubscribe from topic
 */
export async function unsubscribeFromTopic(topic: string): Promise<void> {
  await messaging().unsubscribeFromTopic(topic);
}

/**
 * Setup background message handler (must be called outside component)
 */
export function setupBackgroundHandler(): void {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    // Handle background data messages
    // Widget updates, streak reminders, etc.
    console.log('Background message:', remoteMessage);
  });
}
