import { NextRequest, NextResponse } from 'next/server';
import {
  getRecommendedContentByMood,
  getLiveChannelsByMood,
} from '@/lib/utils/catalog-loader';

/**
 * POST /api/content/mood
 * Get content filtered by mood with real images from TMDB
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

    // Get content for all moods in parallel
    const contentPromises = moodIds.map(moodId => 
      getRecommendedContentByMood(moodId, 10)
    );
    const livePromises = moodIds.map(moodId => 
      getLiveChannelsByMood(moodId, 15) // Aumentado de 5 a 15
    );

    const [contentResults, liveResults] = await Promise.all([
      Promise.all(contentPromises),
      Promise.all(livePromises),
    ]);

    // Flatten and deduplicate results
    const allContent = contentResults.flat();
    const allLive = liveResults.flat();

    // Remove duplicates by id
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
      liveChannels: uniqueLive.slice(0, 15), // Aumentado de 5 a 15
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
