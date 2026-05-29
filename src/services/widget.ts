/**
 * Widget Service - Send/receive content, real-time updates, widget sync
 */

import { db, rtdb } from './firebase';
import { WidgetContent, ContentType, Sticker, AIFilter } from '@/types';
import { uploadImage } from './cloudinary';
import { updateStreak } from './friends';
import firestore from '@react-native-firebase/firestore';

/**
 * Send content to a friend's widget
 */
export async function sendWidgetContent(params: {
  senderId: string;
  recipientId: string;
  groupId?: string;
  imageUri: string;
  type: ContentType;
  caption?: string;
  doodleData?: string;
  stickers?: Sticker[];
  filter?: AIFilter;
}): Promise<WidgetContent> {
  const {
    senderId,
    recipientId,
    groupId,
    imageUri,
    type,
    caption,
    doodleData,
    stickers,
    filter,
  } = params;

  // Upload image to Cloudinary
  const uploadResult = await uploadImage(imageUri, {
    folder: `orbit/widgets/${recipientId}`,
  });

  const contentRef = db.collection('widget_content').doc();
  const now = Date.now();

  const content: WidgetContent = {
    id: contentRef.id,
    senderId,
    recipientId,
    groupId,
    type,
    imageUrl: uploadResult.url,
    thumbnailUrl: uploadResult.thumbnailUrl,
    caption,
    doodleData,
    stickers,
    filter,
    createdAt: now,
    seen: false,
    reactions: [],
  };

  // Write to Firestore
  await contentRef.set(content);

  // Write to Realtime Database for instant widget update
  await rtdb.ref(`widgets/${recipientId}/latest`).set({
    id: content.id,
    imageUrl: uploadResult.url,
    thumbnailUrl: uploadResult.thumbnailUrl,
    senderId,
    caption: caption || '',
    createdAt: now,
  });

  // Update streak
  const friendshipId = [senderId, recipientId].sort().join('_');
  await updateStreak(friendshipId).catch(() => {});

  return content;
}

/**
 * Get received content for widget display
 */
export async function getReceivedContent(
  userId: string,
  limit = 20
): Promise<WidgetContent[]> {
  const snapshot = await db
    .collection('widget_content')
    .where('recipientId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => doc.data() as WidgetContent);
}

/**
 * Get sent content history
 */
export async function getSentContent(
  userId: string,
  limit = 20
): Promise<WidgetContent[]> {
  const snapshot = await db
    .collection('widget_content')
    .where('senderId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => doc.data() as WidgetContent);
}

/**
 * Mark content as seen
 */
export async function markContentSeen(contentId: string): Promise<void> {
  await db.collection('widget_content').doc(contentId).update({
    seen: true,
  });
}

/**
 * Add reaction to content
 */
export async function addReaction(
  contentId: string,
  userId: string,
  emoji: string
): Promise<void> {
  await db.collection('widget_content').doc(contentId).update({
    reactions: firestore.FieldValue.arrayUnion({
      userId,
      emoji,
      createdAt: Date.now(),
    }),
  });
}

/**
 * Subscribe to real-time widget updates
 */
export function subscribeToWidgetUpdates(
  userId: string,
  onUpdate: (content: WidgetContent) => void
): () => void {
  const unsubscribe = db
    .collection('widget_content')
    .where('recipientId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(1)
    .onSnapshot((snapshot) => {
      if (!snapshot.empty) {
        const content = snapshot.docs[0].data() as WidgetContent;
        onUpdate(content);
      }
    });

  return unsubscribe;
}

/**
 * Subscribe to real-time updates via Realtime Database (faster for widgets)
 */
export function subscribeToRealtimeWidget(
  userId: string,
  onUpdate: (data: any) => void
): () => void {
  const ref = rtdb.ref(`widgets/${userId}/latest`);
  ref.on('value', (snapshot) => {
    if (snapshot.exists()) {
      onUpdate(snapshot.val());
    }
  });

  return () => ref.off('value');
}

/**
 * Delete widget content
 */
export async function deleteContent(contentId: string): Promise<void> {
  await db.collection('widget_content').doc(contentId).delete();
}
