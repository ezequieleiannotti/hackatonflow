import { NextResponse } from 'next/server';
import {
  getLiveHighlight,
  getLiveChannels,
  getMockContinueWatching,
} from '@/lib/utils/catalog-loader';
import { createImageDeduplicationService } from '@/lib/utils/image-deduplication';
import { buildHomeCategories } from '@/lib/utils/dynamic-categories';

/**
 * GET /api/content
 * Get initial content with real images from TMDB
 * Ensures no image is used twice on the page
 * Returns dynamic categories based on available content
 */
export async function GET() {
  try {
    // Create a deduplication service for this request
    const deduplicationService = createImageDeduplicationService();

    // Fetch hero content first
    const liveHighlight = await getLiveHighlight(deduplicationService);
    const liveChannels = await getLiveChannels(5, deduplicationService);
    const continueWatching = await getMockContinueWatching(deduplicationService);

    // Build dynamic categories with remaining content
    const categories = await buildHomeCategories(deduplicationService);

    return NextResponse.json({
      liveHighlight: liveHighlight || {
        id: 'live-1',
        title: 'No hay contenido en vivo',
        channelName: 'Flow',
        channelLogo: '',
        currentProgram: 'No hay contenido en vivo',
        timeSlot: '',
        viewerCount: 0,
        explanation: '',
        isLive: false,
      },
      liveChannels,
      continueWatching,
      categories,
    });
  } catch (error) {
    console.error('Content API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
