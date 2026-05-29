/**
 * Settings Store - App preferences with persistence
 */

import { create } from 'zustand';
import { WidgetStyle } from '@/types';

interface SettingsState {
  themeMode: 'light' | 'dark' | 'system';
  haptics: boolean;
  notifications: boolean;
  autoSave: boolean;
  widgetStyle: WidgetStyle;
  hasCompletedOnboarding: boolean;

  // Actions
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  setHaptics: (enabled: boolean) => void;
  setNotifications: (enabled: boolean) => void;
  setAutoSave: (enabled: boolean) => void;
  setWidgetStyle: (style: WidgetStyle) => void;
  completeOnboarding: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  themeMode: 'system',
  haptics: true,
  notifications: true,
  autoSave: true,
  widgetStyle: 'minimal_square',
  hasCompletedOnboarding: false,

  setThemeMode: (mode) => set({ themeMode: mode }),
  setHaptics: (enabled) => set({ haptics: enabled }),
  setNotifications: (enabled) => set({ notifications: enabled }),
  setAutoSave: (enabled) => set({ autoSave: enabled }),
  setWidgetStyle: (style) => set({ widgetStyle: style }),
  completeOnboarding: () => set({ hasCompletedOnboarding: true }),
}));
