import { NextResponse } from 'next/server';
import {
  getLiveHighlight,
  getLiveChannels,
  getRecommendedContent,
  getMockContinueWatching,
} from '@/lib/utils/catalog-loader';
import { createImageDeduplicationService } from '@/lib/utils/image-deduplication';

/**
 * GET /api/content
 * Get initial content with real images from TMDB
 * Ensures no image is used twice on the page
 */
export async function GET() {
  try {
    // Create a deduplication service for this request
    const deduplicationService = createImageDeduplicationService();

    // Fetch content in order of priority, passing the deduplication service
    // This ensures each section gets unique images
    const liveHighlight = await getLiveHighlight(deduplicationService);
    const liveChannels = await getLiveChannels(5, deduplicationService);
    const continueWatching = await getMockContinueWatching(deduplicationService);
    const recommended = await getRecommendedContent(5, deduplicationService);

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
      recommended,
      continueWatching,
    });
  } catch (error) {
    console.error('Content API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
