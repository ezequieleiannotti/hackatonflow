import { NextResponse } from 'next/server';
import {
  getLiveHighlight,
  getLiveChannels,
  getRecommendedContent,
  getMockContinueWatching,
} from '@/lib/utils/catalog-loader';

/**
 * GET /api/content
 * Get initial content with real images from TMDB
 */
export async function GET() {
  try {
    // Fetch all content in parallel
    const [liveHighlight, liveChannels, recommended, continueWatching] = await Promise.all([
      getLiveHighlight(),
      getLiveChannels(5),
      getRecommendedContent(5),
      getMockContinueWatching(),
    ]);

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
