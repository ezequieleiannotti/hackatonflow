import { NextRequest, NextResponse } from 'next/server';
import {
  getRecommendedContentByMood,
  getLiveChannelsByMood,
} from '@/lib/utils/catalog-loader';
import { createImageDeduplicationService } from '@/lib/utils/image-deduplication';

/**
 * POST /api/content/mood
 * Get content filtered by mood with real images from TMDB
 * Ensures no image is used twice on the page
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

    // Get content for all moods sequentially to ensure proper deduplication
    const allContent: any[] = [];
    const allLive: any[] = [];

    for (const moodId of moodIds) {
      const content = await getRecommendedContentByMood(moodId, 10, deduplicationService);
      const live = await getLiveChannelsByMood(moodId, 15, deduplicationService);
      allContent.push(...content);
      allLive.push(...live);
    }

    // Remove duplicates by id (shouldn't happen with deduplication, but just in case)
    const uniqueContent = Array.from(
      new Map(allContent.map(item => [item.id, item])).values()
    );
    const uniqueLive = Array.from(
      new Map(allLive.map(item => [item.id, item])).values()
    );

    // Sort by match percentage
    uniqueContent.sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));

    return NextResponse.json({
      recommended: uniqueContent.slice(0, 10),
      liveChannels: uniqueLive.slice(0, 15),
      liveHighlight: uniqueLive[0] || null,
    });
  } catch (error) {
    console.error('Mood content API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
