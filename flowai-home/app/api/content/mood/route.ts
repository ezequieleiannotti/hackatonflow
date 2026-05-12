import { NextRequest, NextResponse } from 'next/server';
import {
  getMockContinueWatching,
} from '@/lib/utils/catalog-loader';
import { createImageDeduplicationService } from '@/lib/utils/image-deduplication';
import { buildMoodCategories, getLiveByMoods, getLiveHighlightByMoods } from '@/lib/utils/dynamic-categories';

/**
 * POST /api/content/mood
 * Get content filtered by mood with real images from TMDB
 * Ensures no image is used twice on the page
 * Returns dynamic categories based on selected moods
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { moodIds } = body;

    if (!moodIds || !Array.isArray(moodIds) || moodIds.length === 0) {
      return NextResponse.json(
        { error: 'moodIds array is required' },
        { status: 400 }
      );
    }

    // Create a deduplication service for this request
    const deduplicationService = createImageDeduplicationService();

    // Fetch hero content filtered by mood
    const liveHighlight = await getLiveHighlightByMoods(moodIds, deduplicationService);
    const liveChannels = await getLiveByMoods(moodIds, 5, deduplicationService);
    const continueWatching = await getMockContinueWatching(deduplicationService);

    // Build mood-specific categories
    const categories = await buildMoodCategories(moodIds, deduplicationService);

    return NextResponse.json({
      liveHighlight,
      liveChannels,
      continueWatching,
      categories,
    });
  } catch (error) {
    console.error('Mood content API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
