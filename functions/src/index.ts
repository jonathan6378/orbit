/**
 * Orbit Cloud Functions
 * 
 * Handles: Notifications, payments, image processing, subscriptions, moderation
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Razorpay from 'razorpay';
import * as cors from 'cors';

admin.initializeApp();
const db = admin.firestore();
const rtdb = admin.database();
const corsHandler = cors({ origin: true });

// Razorpay instance
const razorpay = new Razorpay({
  key_id: functions.config().razorpay.key_id,
  key_secret: functions.config().razorpay.key_secret,
});

// ─── NOTIFICATIONS ───────────────────────────────────────────

/**
 * Send push notification when new widget content is received
 */
export const onNewWidgetContent = functions.firestore
  .document('widget_content/{contentId}')
  .onCreate(async (snap, context) => {
    const content = snap.data();
    const recipientId = content.recipientId;
    const senderId = content.senderId;

    // Get recipient's FCM token
    const recipientDoc = await db.collection('users').doc(recipientId).get();
    const recipient = recipientDoc.data();
    if (!recipient?.notificationToken) return;

    // Get sender's name
    const senderDoc = await db.collection('users').doc(senderId).get();
    const sender = senderDoc.data();
    const senderName = sender?.displayName || 'Someone';

    // Random notification template
    const templates = [
      { title: 'New memory 💌', body: `${senderName} sent you a moment` },
      { title: `${senderName} 📸`, body: 'Check your widget!' },
      { title: 'Widget updated ✨', body: `${senderName} is thinking of you` },
    ];
    const template = templates[Math.floor(Math.random() * templates.length)];

    await admin.messaging().send({
      token: recipient.notificationToken,
      notification: {
        title: template.title,
        body: template.body,
      },
      data: {
        type: 'new_photo',
        contentId: context.params.contentId,
        senderId,
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'orbit_updates',
          priority: 'high',
          sound: 'default',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    });
  });

/**
 * Send streak reminder notifications daily
 */
export const sendStreakReminders = functions.pubsub
  .schedule('0 20 * * *') // 8 PM daily
  .timeZone('Asia/Kolkata')
  .onRun(async () => {
    const now = Date.now();
    const twentyHoursAgo = now - 20 * 60 * 60 * 1000;

    // Find friendships where streak might expire
    const friendships = await db
      .collection('friendships')
      .where('status', '==', 'active')
      .where('streak', '>', 0)
      .where('lastInteraction', '<', twentyHoursAgo)
      .get();

    const notifications: Promise<any>[] = [];

    for (const doc of friendships.docs) {
      const friendship = doc.data();
      for (const userId of friendship.users) {
        const userDoc = await db.collection('users').doc(userId).get();
        const user = userDoc.data();
        if (!user?.notificationToken) continue;

        notifications.push(
          admin.messaging().send({
            token: user.notificationToken,
            notification: {
              title: "Don't break the streak! 🔥",
              body: `${friendship.streak} day streak — send a photo before midnight!`,
            },
            data: { type: 'streak_reminder' },
          })
        );
      }
    }

    await Promise.allSettled(notifications);
  });

// ─── PAYMENTS ────────────────────────────────────────────────

/**
 * Create Razorpay subscription
 */
export const createSubscription = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const { userId, planId } = req.body;

      const subscription = await razorpay.subscriptions.create({
        plan_id: planId,
        customer_notify: 1,
        total_count: 12,
      });

      // Store pending subscription
      await db.collection('subscriptions').doc(subscription.id).set({
        userId,
        razorpaySubscriptionId: subscription.id,
        status: 'pending',
        createdAt: Date.now(),
      });

      res.json({ subscriptionId: subscription.id });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Verify payment and activate subscription
 */
export const verifyPayment = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const { userId, paymentId, subscriptionId, plan } = req.body;

      // Verify with Razorpay
      const payment = await razorpay.payments.fetch(paymentId);
      if (payment.status !== 'captured') {
        res.status(400).json({ error: 'Payment not captured' });
        return;
      }

      const now = Date.now();
      const endDate = plan === 'annual'
        ? now + 365 * 24 * 60 * 60 * 1000
        : now + 30 * 24 * 60 * 60 * 1000;

      // Activate subscription
      await db.collection('subscriptions').doc(subscriptionId).update({
        status: 'active',
        plan,
        startDate: now,
        endDate,
        autoRenew: true,
        paymentId,
      });

      // Update user
      await db.collection('users').doc(userId).update({
        isPremium: true,
        premiumPlan: plan,
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Cancel subscription
 */
export const cancelSubscription = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const { userId, subscriptionId } = req.body;

      await razorpay.subscriptions.cancel(subscriptionId);

      await db.collection('subscriptions').doc(subscriptionId).update({
        status: 'cancelled',
        autoRenew: false,
      });

      await db.collection('users').doc(userId).update({
        isPremium: false,
        premiumPlan: null,
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
});

/**
 * Razorpay webhook handler
 */
export const razorpayWebhook = functions.https.onRequest(async (req, res) => {
  const event = req.body.event;
  const payload = req.body.payload;

  switch (event) {
    case 'subscription.charged':
      // Subscription renewed successfully
      const subId = payload.subscription.entity.id;
      await db.collection('subscriptions').doc(subId).update({
        status: 'active',
        lastChargedAt: Date.now(),
      });
      break;

    case 'subscription.cancelled':
      const cancelledSubId = payload.subscription.entity.id;
      const subDoc = await db.collection('subscriptions').doc(cancelledSubId).get();
      const sub = subDoc.data();
      if (sub?.userId) {
        await db.collection('users').doc(sub.userId).update({
          isPremium: false,
          premiumPlan: null,
        });
      }
      break;

    case 'payment.failed':
      // Handle failed payment
      break;
  }

  res.json({ status: 'ok' });
});

// ─── IMAGE MANAGEMENT ────────────────────────────────────────

/**
 * Delete image from Cloudinary
 */
export const deleteImage = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const { publicId } = req.body;
      const cloudinary = require('cloudinary').v2;
      
      cloudinary.config({
        cloud_name: functions.config().cloudinary.cloud_name,
        api_key: functions.config().cloudinary.api_key,
        api_secret: functions.config().cloudinary.api_secret,
      });

      await cloudinary.uploader.destroy(publicId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
});

// ─── USER MANAGEMENT ─────────────────────────────────────────

/**
 * Clean up when user deletes account
 */
export const onUserDelete = functions.auth.user().onDelete(async (user) => {
  const uid = user.uid;

  // Delete user document
  await db.collection('users').doc(uid).delete();

  // Delete user's widget content
  const content = await db
    .collection('widget_content')
    .where('senderId', '==', uid)
    .get();
  const batch = db.batch();
  content.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();

  // Remove from realtime database
  await rtdb.ref(`widgets/${uid}`).remove();
});

/**
 * Update streak counts daily
 */
export const updateStreaks = functions.pubsub
  .schedule('0 0 * * *') // Midnight daily
  .timeZone('Asia/Kolkata')
  .onRun(async () => {
    const now = Date.now();
    const fortyEightHoursAgo = now - 48 * 60 * 60 * 1000;

    // Reset expired streaks
    const expired = await db
      .collection('friendships')
      .where('status', '==', 'active')
      .where('streak', '>', 0)
      .where('lastInteraction', '<', fortyEightHoursAgo)
      .get();

    const batch = db.batch();
    expired.docs.forEach((doc) => {
      batch.update(doc.ref, { streak: 0 });
    });
    await batch.commit();
  });

// ─── AI STICKER GENERATION ───────────────────────────────────

/**
 * Generate AI sticker (placeholder - connect to DALL-E/Imagen)
 */
export const generateSticker = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    try {
      const { prompt } = req.body;
      // In production: call OpenAI DALL-E or Google Imagen API
      // For now, return a placeholder
      res.json({
        stickerUrl: `https://via.placeholder.com/200?text=${encodeURIComponent(prompt)}`,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
});
