/**
 * Firebase Service - Core initialization and configuration
 */

import { initializeApp, getApps, getApp } from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import database from '@react-native-firebase/database';
import messaging from '@react-native-firebase/messaging';
import storage from '@react-native-firebase/storage';

// Firebase is auto-initialized via google-services.json (Android) and
// GoogleService-Info.plist (iOS), so we just export the service references

export const firebaseAuth = auth();
export const db = firestore();
export const rtdb = database();
export const fcm = messaging();
export const firebaseStorage = storage();

// Firestore settings for optimal performance
db.settings({
  cacheSizeBytes: firestore.CACHE_SIZE_UNLIMITED,
});

// Enable offline persistence
firestore().enableNetwork();

export default {
  auth: firebaseAuth,
  db,
  rtdb,
  fcm,
  storage: firebaseStorage,
};
