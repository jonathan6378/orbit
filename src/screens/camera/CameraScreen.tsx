/**
 * Camera Screen - Beautiful custom camera experience
 * 
 * Inspired by BeReal, Instagram, Dispo
 * Haptic feedback, gesture controls, smooth interactions
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import { Camera, CameraType, FlashMode } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { Text } from '@/components/ui';
import { spacing, borderRadius } from '@/theme/spacing';

const { width, height } = Dimensions.get('window');

export function CameraScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const cameraRef = useRef<Camera>(null);
  const [facing, setFacing] = useState<CameraType>(CameraType.back);
  const [flash, setFlash] = useState<FlashMode>(FlashMode.off);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  // Animations
  const shutterScale = useSharedValue(1);
  const flashOpacity = useSharedValue(0);

  // Request camera permissions
  React.useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const shutterAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }],
  }));

  const flashAnimStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;

    setIsCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Shutter animation
    shutterScale.value = withSpring(0.85, { damping: 10, stiffness: 400 });
    flashOpacity.value = withTiming(1, { duration: 100 }, () => {
      flashOpacity.value = withTiming(0, { duration: 200 });
    });

    setTimeout(() => {
      shutterScale.value = withSpring(1, { damping: 15, stiffness: 300 });
    }, 150);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: Platform.OS === 'android',
      });

      // Navigate to preview
      navigation.navigate('PhotoPreview', { uri: photo.uri });
    } catch (error) {
      console.error('Capture failed:', error);
    }

    setIsCapturing(false);
  }, [isCapturing]);

  const handleFlipCamera = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFacing((current) =>
      current === CameraType.back ? CameraType.front : CameraType.back
    );
  };

  const handleToggleFlash = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFlash((current) =>
      current === FlashMode.off ? FlashMode.on : FlashMode.off
    );
  };

  if (hasPermission === null) {
    return <View style={[styles.container, { backgroundColor: '#000' }]} />;
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text variant="headingMedium" align="center">
          Camera access needed
        </Text>
        <Text variant="bodyMedium" color={colors.textSecondary} align="center" style={{ marginTop: 8 }}>
          Enable camera access in settings to capture moments
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera */}
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={facing}
        flashMode={flash}
        ratio="1:1"
      />

      {/* Flash overlay */}
      <Animated.View
        style={[styles.flashOverlay, flashAnimStyle]}
        pointerEvents="none"
      />

      {/* Top controls */}
      <Animated.View entering={FadeIn.delay(300)} style={styles.topControls}>
        <Pressable style={styles.controlButton} onPress={() => navigation.goBack()}>
          <Text style={styles.controlIcon}>✕</Text>
        </Pressable>
        <Pressable
          style={[styles.controlButton, flash === FlashMode.on && styles.controlActive]}
          onPress={handleToggleFlash}
        >
          <Text style={styles.controlIcon}>⚡</Text>
        </Pressable>
      </Animated.View>

      {/* Bottom controls */}
      <Animated.View entering={FadeInDown.delay(200)} style={styles.bottomControls}>
        {/* Gallery shortcut */}
        <Pressable style={styles.galleryButton}>
          <View style={[styles.galleryThumb, { backgroundColor: colors.backgroundTertiary }]} />
        </Pressable>

        {/* Shutter button */}
        <Animated.View style={shutterAnimStyle}>
          <Pressable
            style={styles.shutterButton}
            onPress={handleCapture}
            disabled={isCapturing}
          >
            <View style={styles.shutterInner} />
          </Pressable>
        </Animated.View>

        {/* Flip camera */}
        <Pressable style={styles.flipButton} onPress={handleFlipCamera}>
          <Text style={styles.controlIcon}>🔄</Text>
        </Pressable>
      </Animated.View>

      {/* Caption hint */}
      <Animated.View entering={FadeIn.delay(500)} style={styles.captionHint}>
        <BlurView intensity={40} style={styles.captionBlur}>
          <Text variant="labelSmall" color="rgba(255,255,255,0.8)" align="center">
            Capture a moment for your people ✨
          </Text>
        </BlurView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    margin: 4,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFF',
    zIndex: 100,
  },
  topControls: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlActive: {
    backgroundColor: 'rgba(255,200,0,0.3)',
  },
  controlIcon: {
    fontSize: 18,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
  },
  shutterButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
    backgroundColor: '#FFF',
  },
  galleryButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  galleryThumb: {
    width: '100%',
    height: '100%',
  },
  flipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionHint: {
    position: 'absolute',
    bottom: 140,
    alignSelf: 'center',
  },
  captionBlur: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
});
