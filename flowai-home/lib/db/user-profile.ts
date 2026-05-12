import { query, QueryError } from './client';
import { UserProfile } from '../types';

/**
 * Data access layer for user_profile table
 */

/**
 * Get user profile by user ID
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const result = await query<UserProfile>(
      `SELECT 
        user_id as "userId",
        name,
        favorite_genres as "favoriteGenres",
        accuracy_score as "accuracyScore",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM user_profile
      WHERE user_id = $1`,
      [userId]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw new QueryError(
      `Failed to get user profile for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Create a new user profile
 */
export async function createUserProfile(
  userId: string,
  name: string,
  favoriteGenres: string[] = []
): Promise<UserProfile> {
  try {
    const result = await query<UserProfile>(
      `INSERT INTO user_profile (user_id, name, favorite_genres)
      VALUES ($1, $2, $3)
      RETURNING 
        user_id as "userId",
        name,
        favorite_genres as "favoriteGenres",
        accuracy_score as "accuracyScore",
        created_at as "createdAt",
        updated_at as "updatedAt"`,
      [userId, name, favoriteGenres]
    );

    return result.rows[0];
  } catch (error) {
    throw new QueryError(
      `Failed to create user profile for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Update user profile accuracy score
 */
export async function updateUserProfile(
  userId: string,
  updates: {
    accuracyScore?: number;
    favoriteGenres?: string[];
  }
): Promise<UserProfile> {
  try {
    const setClauses: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.accuracyScore !== undefined) {
      setClauses.push(`accuracy_score = $${paramIndex++}`);
      values.push(updates.accuracyScore);
    }

    if (updates.favoriteGenres !== undefined) {
      setClauses.push(`favorite_genres = $${paramIndex++}`);
      values.push(updates.favoriteGenres);
    }

    if (setClauses.length === 0) {
      throw new Error('No updates provided');
    }

    values.push(userId);

    const result = await query<UserProfile>(
      `UPDATE user_profile
      SET ${setClauses.join(', ')}
      WHERE user_id = $${paramIndex}
      RETURNING 
        user_id as "userId",
        name,
        favorite_genres as "favoriteGenres",
        accuracy_score as "accuracyScore",
        created_at as "createdAt",
        updated_at as "updatedAt"`,
      values
    );

    if (result.rows.length === 0) {
      throw new Error(`User profile not found for user ${userId}`);
    }

    return result.rows[0];
  } catch (error) {
    throw new QueryError(
      `Failed to update user profile for user ${userId}`,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * Get or create user profile
 * Useful for ensuring a profile exists before operations
 */
export async function getOrCreateUserProfile(
  userId: string,
  name: string
): Promise<UserProfile> {
  const existing = await getUserProfile(userId);
  
  if (existing) {
    return existing;
  }

  return await createUserProfile(userId, name);
}
