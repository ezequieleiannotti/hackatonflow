/**
 * Image service for fetching real movie/TV show posters from TMDB
 * Uses The Movie Database (TMDB) API to get real images
 */

// TMDB API configuration
const TMDB_API_KEY = process.env.TMDB_API_KEY || ''; // Free API key from themoviedb.org
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500'; // w500 = 500px width

// In-memory cache to avoid repeated API calls
const imageCache = new Map<string, string>();

interface TMDBSearchResult {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string;
  backdrop_path?: string;
  release_date?: string;
  first_air_date?: string;
}

interface TMDBSearchResponse {
  results: TMDBSearchResult[];
}

/**
 * Search for a movie or TV show on TMDB
 */
async function searchTMDB(title: string, year?: number, type: 'movie' | 'tv' = 'movie'): Promise<string | null> {
  // If no API key, return null immediately (will use placeholder)
  if (!TMDB_API_KEY) {
    return null;
  }

  // Check cache first
  const cacheKey = `${type}:${title}:${year || ''}`;
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey)!;
  }

  try {
    const endpoint = type === 'movie' ? 'search/movie' : 'search/tv';
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      query: title,
      language: 'es-ES', // Spanish results preferred
    });

    if (year) {
      params.append(type === 'movie' ? 'year' : 'first_air_date_year', year.toString());
    }

    const response = await fetch(`${TMDB_BASE_URL}/${endpoint}?${params}`, {
      next: { revalidate: 86400 }, // Cache for 24 hours
    });

    if (!response.ok) {
      console.error(`TMDB API error: ${response.status}`);
      return null;
    }

    const data: TMDBSearchResponse = await response.json();

    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const posterPath = result.poster_path || result.backdrop_path;

      if (posterPath) {
        const imageUrl = `${TMDB_IMAGE_BASE_URL}${posterPath}`;
        imageCache.set(cacheKey, imageUrl);
        return imageUrl;
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching from TMDB:', error);
    return null;
  }
}

/**
 * Get image URL for a movie
 */
export async function getMovieImage(title: string, year?: number): Promise<string | null> {
  return searchTMDB(title, year, 'movie');
}

/**
 * Get image URL for a TV show
 */
export async function getTVShowImage(title: string, year?: number): Promise<string | null> {
  return searchTMDB(title, year, 'tv');
}

/**
 * Get image URL for any content (auto-detect type)
 */
export async function getContentImage(
  title: string,
  originalTitle: string,
  year?: number,
  type: 'pelicula' | 'episodio' | 'vivo' = 'pelicula'
): Promise<string | null> {
  // If no API key, return null immediately
  if (!TMDB_API_KEY) {
    return null;
  }

  // Try with original title first (often in English, better for TMDB)
  let imageUrl = null;

  if (type === 'episodio') {
    // For TV episodes, search for the series
    imageUrl = await getTVShowImage(originalTitle, year);
    if (!imageUrl) {
      imageUrl = await getTVShowImage(title, year);
    }
  } else {
    // For movies and live content
    imageUrl = await getMovieImage(originalTitle, year);
    if (!imageUrl) {
      imageUrl = await getMovieImage(title, year);
    }
  }

  return imageUrl;
}

/**
 * Generate a placeholder image URL based on content type
 */
export function getPlaceholderImage(contentType: 'movie' | 'series' | 'live' | 'documentary', title?: string): string {
  // Use picsum.photos for random placeholder images
  // Each title gets a consistent seed for the same image
  const seed = title ? title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : Math.random() * 1000;
  
  // Return a placeholder image from picsum.photos (free service)
  return `https://picsum.photos/seed/${seed}/500/750`;
}

/**
 * Clear the image cache (useful for testing)
 */
export function clearImageCache(): void {
  imageCache.clear();
}

/**
 * Get cache size
 */
export function getImageCacheSize(): number {
  return imageCache.size;
}
