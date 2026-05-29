/**
 * AI Service - Filters, captions, stickers, prompts
 * 
 * Powered by Gemini API / OpenAI
 */

import { AIFilter, AIPrompt } from '@/types';
import { getAITransformUrl } from './cloudinary';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

/**
 * Apply AI filter to image (Cloudinary-based transforms)
 */
export function applyAIFilter(publicId: string, filter: AIFilter): string {
  return getAITransformUrl(publicId, filter);
}

/**
 * Generate caption for image using Gemini Vision
 */
export async function generateCaption(imageUrl: string): Promise<string> {
  try {
    const response = await fetch(
      `${GEMINI_BASE_URL}/models/gemini-pro-vision:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Generate a short, cute, emotional caption (max 10 words) for this photo. Make it feel like something a Gen-Z person would write for their best friend or partner. Be warm and playful.',
                },
                {
                  inlineData: {
                    mimeType: 'image/jpeg',
                    data: imageUrl, // In production, convert to base64
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 30,
          },
        }),
      }
    );

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Thinking of you ✨';
  } catch (error) {
    return 'Sent with love 💕';
  }
}

/**
 * Generate AI compliment based on photo
 */
export async function generateCompliment(imageUrl: string): Promise<string> {
  try {
    const response = await fetch(
      `${GEMINI_BASE_URL}/models/gemini-pro-vision:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Generate a sweet, genuine compliment about this photo. Max 15 words. Be warm, positive, and emotionally engaging. Use Gen-Z language.',
                },
                {
                  inlineData: {
                    mimeType: 'image/jpeg',
                    data: imageUrl,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 40,
          },
        }),
      }
    );

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'You look amazing! ✨';
  } catch (error) {
    return 'This is everything 💫';
  }
}

/**
 * Get daily smart prompt
 */
export async function getDailyPrompt(): Promise<AIPrompt> {
  try {
    const response = await fetch(
      `${GEMINI_BASE_URL}/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Generate a creative photo prompt for a social widget app. The prompt should inspire users to take and share a photo with friends or their partner. Return JSON format: { "text": "prompt text", "emoji": "relevant emoji", "category": "romantic|friendship|fun|creative" }. Make it feel casual, fun, Gen-Z.`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 1.0,
            maxOutputTokens: 100,
          },
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    return {
      id: `prompt_${Date.now()}`,
      text: parsed.text,
      emoji: parsed.emoji,
      category: parsed.category,
    };
  } catch (error) {
    // Fallback prompt
    return {
      id: `prompt_${Date.now()}`,
      text: "What's your vibe right now?",
      emoji: '✨',
      category: 'fun',
    };
  }
}

/**
 * Generate AI sticker from text
 */
export async function generateSticker(prompt: string): Promise<string> {
  // This would use DALL-E or Gemini Imagen in production
  // For now, return a placeholder
  try {
    const response = await fetch(`${process.env.API_BASE_URL}/generateSticker`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    const data = await response.json();
    return data.stickerUrl;
  } catch (error) {
    throw new Error('Sticker generation failed');
  }
}

/**
 * Available AI filters with metadata
 */
export const AI_FILTERS: {
  id: AIFilter;
  name: string;
  emoji: string;
  isPremium: boolean;
}[] = [
  { id: 'cartoon', name: 'Cartoon', emoji: '🎨', isPremium: false },
  { id: 'anime', name: 'Anime', emoji: '✨', isPremium: false },
  { id: 'sketch', name: 'Sketch', emoji: '✏️', isPremium: false },
  { id: 'ghibli', name: 'Ghibli', emoji: '🌸', isPremium: true },
  { id: 'retro_film', name: 'Retro Film', emoji: '📷', isPremium: true },
  { id: 'cinematic', name: 'Cinematic', emoji: '🎬', isPremium: true },
  { id: 'watercolor', name: 'Watercolor', emoji: '🖌️', isPremium: true },
  { id: 'cyberpunk', name: 'Cyberpunk', emoji: '🌃', isPremium: true },
  { id: 'dreamy', name: 'Dreamy', emoji: '💭', isPremium: true },
  { id: 'enhancement', name: 'Enhance', emoji: '⚡', isPremium: false },
];
