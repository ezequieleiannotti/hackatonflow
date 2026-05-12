import { NextRequest, NextResponse } from 'next/server';
import { getRecommendations, KiroError } from '@/lib/kiro/client';
import { getUserProfile } from '@/lib/db/user-profile';
import { getWatchHistory } from '@/lib/db/watch-history';
import { KiroRecommendationRequest, RecommendationsResponse } from '@/lib/types';

/**
 * POST /api/recommendations
 * Get personalized recommendations from Kiro
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, moods } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    // Fetch user profile and watch history
    const [userProfile, watchHistory] = await Promise.all([
      getUserProfile(userId),
      getWatchHistory(userId, 100),
    ]);

    if (!userProfile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Build Kiro request
    const now = new Date();
    const hour = now.getHours();
    const timeOfDay = 
      hour < 12 ? 'morning' :
      hour < 18 ? 'afternoon' :
      hour < 21 ? 'evening' : 'night';

    const kiroRequest: KiroRecommendationRequest = {
      userId,
      userProfile: {
        favoriteGenres: userProfile.favoriteGenres,
        watchHistory: watchHistory.map(h => ({
          contentId: h.contentId,
          contentType: h.contentType,
          completionRate: h.progressPercentage,
        })),
      },
      context: {
        timeOfDay,
        dayOfWeek: now.toLocaleDateString('es-AR', { weekday: 'long' }),
        timestamp: now.toISOString(),
      },
      moods: moods || undefined,
    };

    // Get recommendations from Kiro with timeout handling
    let kiroResponse;
    try {
      kiroResponse = await getRecommendations(kiroRequest);
    } catch (error) {
      if (error instanceof KiroError) {
        console.error('Kiro timeout or error, returning fallback content');
        // TODO: Return cached/fallback content
        return NextResponse.json(
          { error: 'Recommendations temporarily unavailable' },
          { status: 503 }
        );
      }
      throw error;
    }

    // Format response
    const response: RecommendationsResponse = {
      liveNowHighlight: {
        id: kiroResponse.recommendations.liveContent.highlight.contentId,
        title: kiroResponse.recommendations.liveContent.highlight.currentProgram,
        channelName: kiroResponse.recommendations.liveContent.highlight.channelName,
        channelLogo: '', // TODO: Fetch from CDN
        currentProgram: kiroResponse.recommendations.liveContent.highlight.currentProgram,
        timeSlot: '', // TODO: Fetch from content metadata
        viewerCount: kiroResponse.recommendations.liveContent.highlight.viewerCount,
        explanation: kiroResponse.explanations[kiroResponse.recommendations.liveContent.highlight.contentId] || '',
        isLive: true,
      },
      liveChannels: kiroResponse.recommendations.liveContent.channels.map(c => ({
        id: c.contentId,
        title: c.currentProgram,
        channelName: c.channelName,
        channelLogo: '',
        currentProgram: c.currentProgram,
        timeSlot: '',
        viewerCount: c.viewerCount,
        explanation: kiroResponse.explanations[c.contentId] || '',
        isLive: true,
      })),
      recommendedContent: kiroResponse.recommendations.onDemand.slice(0, 5).map(c => ({
        id: c.contentId,
        title: c.title,
        contentType: c.contentType as any,
        explanation: kiroResponse.explanations[c.contentId] || '',
        matchPercentage: c.matchPercentage,
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Recommendations API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
