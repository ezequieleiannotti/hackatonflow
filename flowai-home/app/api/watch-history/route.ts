import { NextRequest, NextResponse } from 'next/server';
import { getIncompleteContent, updateWatchHistory } from '@/lib/db/watch-history';
import { WatchHistoryResponse, UpdateWatchHistoryRequest, UpdateWatchHistoryResponse } from '@/lib/types';
import { getCompletedRecommendedCount, getTotalRecommendedCount } from '@/lib/db/watch-history';
import { updateUserProfile } from '@/lib/db/user-profile';

/**
 * GET /api/watch-history
 * Fetch user's incomplete content for Continue Watching section
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '3', 10);

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const items = await getIncompleteContent(userId, limit);

    // Transform to WatchHistoryItem format with mock titles
    const response: WatchHistoryResponse = {
      items: items.map(item => ({
        id: item.id.toString(),
        contentId: item.contentId,
        title: `Content ${item.contentId}`, // TODO: Fetch from CDN
        thumbnailUrl: undefined, // TODO: Fetch from CDN
        progressPercentage: item.progressPercentage,
        remainingMinutes: item.remainingMinutes,
        lastWatchedAt: item.lastWatchedAt,
        contentType: item.contentType,
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Watch history GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/watch-history
 * Update watch progress for content
 */
export async function POST(request: NextRequest) {
  try {
    const body: UpdateWatchHistoryRequest = await request.json();
    const { userId, contentId, contentType, progressPercentage, remainingMinutes } = body;

    if (!userId || !contentId || !contentType || progressPercentage === undefined || remainingMinutes === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Update watch history
    const updatedItem = await updateWatchHistory(
      userId,
      contentId,
      contentType,
      progressPercentage,
      remainingMinutes,
      false // wasRecommended - TODO: track this properly
    );

    // If content was completed and recommended, recalculate accuracy score
    if (updatedItem.wasCompleted && updatedItem.wasRecommended) {
      const completedCount = await getCompletedRecommendedCount(userId);
      const totalCount = await getTotalRecommendedCount(userId);
      
      if (totalCount > 0) {
        const accuracyScore = (completedCount / totalCount) * 100;
        await updateUserProfile(userId, { accuracyScore });
      }
    }

    const response: UpdateWatchHistoryResponse = {
      success: true,
      updatedItem: {
        id: updatedItem.id.toString(),
        contentId: updatedItem.contentId,
        title: `Content ${updatedItem.contentId}`, // TODO: Fetch from CDN
        thumbnailUrl: undefined,
        progressPercentage: updatedItem.progressPercentage,
        remainingMinutes: updatedItem.remainingMinutes,
        lastWatchedAt: updatedItem.lastWatchedAt,
        contentType: updatedItem.contentType,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Watch history POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
