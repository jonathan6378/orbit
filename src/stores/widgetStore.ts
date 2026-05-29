/**
 * Widget Store - Widget content, received/sent photos, real-time updates
 */

import { create } from 'zustand';
import { WidgetContent, WidgetStyle } from '@/types';

interface WidgetState {
  // Received content (shown on widget)
  receivedContent: WidgetContent[];
  latestContent: WidgetContent | null;
  
  // Sent content history
  sentContent: WidgetContent[];
  
  // Widget configuration
  activeWidgetStyle: WidgetStyle;
  
  // Loading states
  isLoading: boolean;
  isSending: boolean;
  
  // Actions
  setReceivedContent: (content: WidgetContent[]) => void;
  addReceivedContent: (content: WidgetContent) => void;
  setSentContent: (content: WidgetContent[]) => void;
  addSentContent: (content: WidgetContent) => void;
  setActiveWidgetStyle: (style: WidgetStyle) => void;
  markAsSeen: (contentId: string) => void;
  setLoading: (loading: boolean) => void;
  setSending: (sending: boolean) => void;
}

export const useWidgetStore = create<WidgetState>((set) => ({
  receivedContent: [],
  latestContent: null,
  sentContent: [],
  activeWidgetStyle: 'minimal_square',
  isLoading: false,
  isSending: false,

  setReceivedContent: (content) =>
    set({
      receivedContent: content,
      latestContent: content.length > 0 ? content[0] : null,
    }),

  addReceivedContent: (content) =>
    set((state) => ({
      receivedContent: [content, ...state.receivedContent],
      latestContent: content,
    })),

  setSentContent: (content) => set({ sentContent: content }),

  addSentContent: (content) =>
    set((state) => ({
      sentContent: [content, ...state.sentContent],
    })),

  setActiveWidgetStyle: (style) => set({ activeWidgetStyle: style }),

  markAsSeen: (contentId) =>
    set((state) => ({
      receivedContent: state.receivedContent.map((c) =>
        c.id === contentId ? { ...c, seen: true } : c
      ),
    })),

  setLoading: (isLoading) => set({ isLoading }),
  setSending: (isSending) => set({ isSending }),
}));
