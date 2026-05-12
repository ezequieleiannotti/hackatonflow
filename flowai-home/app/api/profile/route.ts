import { NextRequest, NextResponse } from 'next/server';
import { getUserProfile } from '@/lib/db/user-profile';
import { getWatchHistoryCount, getCompletedRecommendedCount, getTotalRecommendedCount } from '@/lib/db/watch-history';
import { ProfileResponse } from '@/lib/types';

/**
 * GET /api/profile
 * Fetch user profile data with accuracy score
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const userProfile = await getUserProfile(userId);

    if (!userProfile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Get watch history count to determine if user is new
    const watchHistoryCount = await getWatchHistoryCount(userId);
    const isNewUser = watchHistoryCount < 3;

    // Calculate accuracy score if user has enough interactions
    let accuracyScore = userProfile.accuracyScore;
    
    if (!isNewUser) {
      const completedCount = await getCompletedRecommendedCount(userId);
      const totalCount = await getTotalRecommendedCount(userId);
      
      if (totalCount >= 10) {
        accuracyScore = (completedCount / totalCount) * 100;
      } else {
        accuracyScore = undefined; // Show "Aprendiendo tus gustos"
      }
    }

    const response: ProfileResponse = {
      userId: userProfile.userId,
      name: userProfile.name,
      favoriteGenres: userProfile.favoriteGenres,
      accuracyScore,
      isNewUser,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Profile API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
