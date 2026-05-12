import { query, QueryError } from './client';
import { WatchHistory } from '../types';

/**
 * Data access layer for watch_history table
 */

/**
 * Get watch history for a user with pagination
 */
export async function getWatchHistory(
  userId: string,
  limit: number = 100,
  offset: number = 0
): Promise<WatchHistory[]> {
  try {
    const result = await query<WatchHistory>(
      `SELECT 
        id,
        user_id as "userId",
        content_id as "contentId",
        content_type as "contentType",
        progress_percentage as "progressPercentage",
        remaining_minutes as "remainingMinutes",
        last_watched_at as "lastWatchedAt",
        was_recommended as "wasRecommended",
        was_completed as "wasCompleted"
      FROM watch_history
      WHERE user_id = $1
      ORDER BY last_watched_at DESC
      LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return result.rows;
  } catch (error) {
    throw new QueryError(
      `Failed to get watch history for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Get incomplete content for Continue Watching section
 */
export async function getIncompleteContent(
  userId: string,
  limit: number = 3
): Promise<WatchHistory[]> {
  try {
    const result = await query<WatchHistory>(
      `SELECT 
        id,
        user_id as "userId",
        content_id as "contentId",
        content_type as "contentType",
        progress_percentage as "progressPercentage",
        remaining_minutes as "remainingMinutes",
        last_watched_at as "lastWatchedAt",
        was_recommended as "wasRecommended",
        was_completed as "wasCompleted"
      FROM watch_history
      WHERE user_id = $1 AND was_completed = FALSE
      ORDER BY last_watched_at DESC
      LIMIT $2`,
      [userId, limit]
    );

    return result.rows;
  } catch (error) {
    throw new QueryError(
      `Failed to get incomplete content for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Update or create watch history entry
 */
export async function updateWatchHistory(
  userId: string,
  contentId: string,
  contentType: string,
  progressPercentage: number,
  remainingMinutes: number,
  wasRecommended: boolean = false
): Promise<WatchHistory> {
  try {
    // Determine if content is completed (>= 90% watched)
    const wasCompleted = progressPercentage >= 90;

    // Check if entry exists
    const existing = await query(
      `SELECT id FROM watch_history 
       WHERE user_id = $1 AND content_id = $2`,
      [userId, contentId]
    );

    let result;

    if (existing.rows.length > 0) {
      // Update existing entry
      result = await query<WatchHistory>(
        `UPDATE watch_history
        SET 
          progress_percentage = $1,
          remaining_minutes = $2,
          last_watched_at = CURRENT_TIMESTAMP,
          was_completed = $3
        WHERE user_id = $4 AND content_id = $5
        RETURNING 
          id,
          user_id as "userId",
          content_id as "contentId",
          content_type as "contentType",
          progress_percentage as "progressPercentage",
          remaining_minutes as "remainingMinutes",
          last_watched_at as "lastWatchedAt",
          was_recommended as "wasRecommended",
          was_completed as "wasCompleted"`,
        [progressPercentage, remainingMinutes, wasCompleted, userId, contentId]
      );
    } else {
      // Create new entry
      result = await query<WatchHistory>(
        `INSERT INTO watch_history (
          user_id, content_id, content_type, progress_percentage, 
          remaining_minutes, was_recommended, was_completed
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING 
          id,
          user_id as "userId",
          content_id as "contentId",
          content_type as "contentType",
          progress_percentage as "progressPercentage",
          remaining_minutes as "remainingMinutes",
          last_watched_at as "lastWatchedAt",
          was_recommended as "wasRecommended",
          was_completed as "wasCompleted"`,
        [userId, contentId, contentType, progressPercentage, remainingMinutes, wasRecommended, wasCompleted]
      );
    }

    return result.rows[0];
  } catch (error) {
    throw new QueryError(
      `Failed to update watch history for user ${userId}, content ${contentId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Get count of watch history entries for a user
 * Used to determine if user is new (< 3 entries)
 */
export async function getWatchHistoryCount(userId: string): Promise<number> {
  try {
    const result = await query<{ count: string }>(
      `SELECT COUNT(*) as count
      FROM watch_history
      WHERE user_id = $1`,
      [userId]
    );

    return parseInt(result.rows[0].count, 10);
  } catch (error) {
    throw new QueryError(
      `Failed to get watch history count for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Get completed recommended content count
 * Used for accuracy score calculation
 */
export async function getCompletedRecommendedCount(userId: string): Promise<number> {
  try {
    const result = await query<{ count: string }>(
      `SELECT COUNT(*) as count
      FROM watch_history
      WHERE user_id = $1 AND was_recommended = TRUE AND was_completed = TRUE`,
      [userId]
    );

    return parseInt(result.rows[0].count, 10);
  } catch (error) {
    throw new QueryError(
      `Failed to get completed recommended count for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Get total recommended content count
 * Used for accuracy score calculation
 */
export async function getTotalRecommendedCount(userId: string): Promise<number> {
  try {
    const result = await query<{ count: string }>(
      `SELECT COUNT(*) as count
      FROM watch_history
      WHERE user_id = $1 AND was_recommended = TRUE`,
      [userId]
    );

    return parseInt(result.rows[0].count, 10);
  } catch (error) {
    throw new QueryError(
      `Failed to get total recommended count for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}
