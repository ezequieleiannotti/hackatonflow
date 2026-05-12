/**
 * Utilities for mood-based content reordering
 * Now using real catalog data with emotion-based filtering
 */

import { MoodOption, RecommendedItem, LiveContent } from '../types';
import { 
  getRecommendedContentByMood, 
  getLiveChannelsByMood,
  MOOD_TO_EMOTION_MAP 
} from './catalog-loader';

/**
 * Get recommended content based on selected moods
 * Returns content from the catalog filtered by mood emotions
 */
export function getContentByMoods(moods: MoodOption[], limit: number = 5): RecommendedItem[] {
  if (moods.length === 0) {
    return [];
  }

  // Get content for the first mood (primary mood)
  const primaryMood = moods[0];
  const content = getRecommendedContentByMood(primaryMood.id, limit);

  // Update explanations to include the full mood label
  return content.map(item => ({
    ...item,
    explanation: `Porque elegiste ${primaryMood.emoji} ${primaryMood.label}`,
  }));
}

/**
 * Get live channels based on selected moods
 * Returns live channels from the catalog filtered by mood emotions
 */
export function getLiveChannelsByMoods(moods: MoodOption[], limit: number = 5): LiveContent[] {
  if (moods.length === 0) {
    return [];
  }

  // Get channels for the first mood (primary mood)
  const primaryMood = moods[0];
  const channels = getLiveChannelsByMood(primaryMood.id, limit);

  // Update explanations to include the full mood label
  return channels.map(channel => ({
    ...channel,
    explanation: `Porque elegiste ${primaryMood.emoji} ${primaryMood.label}`,
  }));
}

/**
 * Reorder recommended content based on selected moods (legacy function for compatibility)
 * @deprecated Use getContentByMoods instead
 */
export function reorderContentByMoods(
  content: RecommendedItem[],
  moods: MoodOption[]
): RecommendedItem[] {
  if (moods.length === 0) {
    return content;
  }

  // Get fresh content from catalog based on moods
  return getContentByMoods(moods, 5);
}

/**
 * Reorder live channels based on selected moods (legacy function for compatibility)
 * @deprecated Use getLiveChannelsByMoods instead
 */
export function reorderLiveChannelsByMoods(
  channels: LiveContent[],
  moods: MoodOption[]
): LiveContent[] {
  if (moods.length === 0) {
    return channels;
  }

  // Get fresh channels from catalog based on moods
  return getLiveChannelsByMoods(moods, 5);
}

/**
 * Generate fallback message when no content matches moods
 */
export function getFallbackMessage(moods: MoodOption[]): string {
  if (moods.length === 0) {
    return '';
  }

  return 'No encontramos contenido exacto para tu mood, pero esto te puede gustar';
}

/**
 * Get available emotions for a mood
 */
export function getEmotionsForMood(moodId: string): string[] {
  return MOOD_TO_EMOTION_MAP[moodId] || [];
}
