/**
 * Orbit App - Entry Point
 * 
 * Premium emotional social widget app
 */

import React, { useEffect } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import { AppNavigator } from '@/navigation/AppNavigator';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { setupBackgroundHandler } from '@/services/notifications';
import auth from '@react-native-firebase/auth';
import { getUserProfile } from '@/services/auth';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// Suppress known warnings in dev
LogBox.ignoreLogs(['Require cycle']);

// Setup background notification handler
setupBackgroundHandler();

export default function App() {
  const { colors } = useTheme();
  const { setUser, setFirebaseUser, setLoading } = useAuthStore();

  useEffect(() => {
    // Load fonts
    async function loadResources() {
      try {
        await Font.loadAsync({
          'Inter-Regular': require('./assets/fonts/Inter-Regular.ttf'),
          'Inter-Medium': require('./assets/fonts/Inter-Medium.ttf'),
          'Inter-SemiBold': require('./assets/fonts/Inter-SemiBold.ttf'),
          'Inter-Bold': require('./assets/fonts/Inter-Bold.ttf'),
        });
      } catch (e) {
        console.warn('Font loading error:', e);
      }
    }
    loadResources();
  }, []);

  useEffect(() => {
    // Listen to Firebase auth state
    const unsubscribe = auth().onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        setFirebaseUser(firebaseUser);
        try {
          const userProfile = await getUserProfile(firebaseUser.uid);
          setUser(userProfile);
        } catch (error) {
          // New user - will be created during sign-in flow
          setLoading(false);
        }
      } else {
        setUser(null);
        setFirebaseUser(null);
      }
      
      // Hide splash screen after auth check
      await SplashScreen.hideAsync();
    });

    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar
          barStyle={colors.statusBar === 'dark' ? 'dark-content' : 'light-content'}
          backgroundColor="transparent"
          translucent
        />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
