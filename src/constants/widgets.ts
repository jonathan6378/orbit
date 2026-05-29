/**
 * Widget Themes Configuration
 */

import { WidgetTheme } from '@/types';

export const WIDGET_THEMES: WidgetTheme[] = [
  {
    id: 'minimal_square',
    name: 'Minimal',
    description: 'Clean, simple, elegant',
    preview: 'widget_minimal',
    isPremium: false,
    category: 'minimal',
  },
  {
    id: 'polaroid',
    name: 'Polaroid',
    description: 'Classic instant film look',
    preview: 'widget_polaroid',
    isPremium: false,
    category: 'retro',
  },
  {
    id: 'couples',
    name: 'Couples',
    description: 'Split widget with both photos',
    preview: 'widget_couples',
    isPremium: true,
    category: 'romantic',
  },
  {
    id: 'circular',
    name: 'Circular',
    description: 'Round minimal design',
    preview: 'widget_circular',
    isPremium: false,
    category: 'minimal',
  },
  {
    id: 'glass',
    name: 'Glass',
    description: 'Frosted glass aesthetic',
    preview: 'widget_glass',
    isPremium: true,
    category: 'artistic',
  },
  {
    id: 'retro_film',
    name: 'Retro Film',
    description: 'Vintage film strip style',
    preview: 'widget_retro',
    isPremium: true,
    category: 'retro',
  },
  {
    id: 'black_minimal',
    name: 'Dark Mode',
    description: 'Sleek black background',
    preview: 'widget_black',
    isPremium: false,
    category: 'minimal',
  },
  {
    id: 'pinterest_moodboard',
    name: 'Moodboard',
    description: 'Pinterest-style collage',
    preview: 'widget_moodboard',
    isPremium: true,
    category: 'artistic',
  },
];

export const WIDGET_SIZES = {
  small: { width: 2, height: 2 },
  medium: { width: 4, height: 2 },
  large: { width: 4, height: 4 },
} as const;
