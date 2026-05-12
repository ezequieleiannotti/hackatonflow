/**
 * Dynamic categories system for FlowAI Home
 * Creates rich, contextual content categories based on catalog data
 */

import { 
  getAllCatalogItems, 
  getCatalogItemsByType, 
  getCatalogItemsByMood,
  catalogItemToLiveContent,
  catalogItemToRecommendedItem,
  CatalogItem 
} from './catalog-loader';
import { LiveContent, RecommendedItem } from '../types';
import { ImageDeduplicationService } from './image-deduplication';

export interface ContentCategory {
  id: string;
  title: string;
  subtitle?: string;
  items: (LiveContent | RecommendedItem)[];
  type: 'live' | 'movies' | 'series' | 'mixed';
}

/**
 * Get top movies by popularity
 */
export async function getTopMovies(
  limit: number = 10,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem[]> {
  const movies = getCatalogItemsByType('pelicula');
  
  // Filter out already used content
  const filtered = deduplicationService
    ? movies.filter(item => !deduplicationService.isContentUsed(item.id))
    : movies;
  
  // Sort by popularity
  const sorted = filtered.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N
  const topItems = sorted.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToRecommendedItem(item, deduplicationService)));
}

/**
 * Get top series by popularity
 */
export async function getTopSeries(
  limit: number = 10,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem[]> {
  const episodes = getCatalogItemsByType('episodio');
  
  // Group by series name
  const seriesMap = new Map<string, CatalogItem>();
  episodes.forEach(episode => {
    const seriesName = episode.serie || episode.titulo;
    if (!seriesMap.has(seriesName)) {
      seriesMap.set(seriesName, episode);
    } else {
      // Keep the one with higher popularity
      const existing = seriesMap.get(seriesName)!;
      if (episode.popularidad > existing.popularidad) {
        seriesMap.set(seriesName, episode);
      }
    }
  });
  
  const uniqueSeries = Array.from(seriesMap.values());
  
  // Filter out already used content
  const filtered = deduplicationService
    ? uniqueSeries.filter(item => !deduplicationService.isContentUsed(item.id))
    : uniqueSeries;
  
  // Sort by popularity
  const sorted = filtered.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N
  const topItems = sorted.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToRecommendedItem(item, deduplicationService)));
}

/**
 * Get live channels (all available)
 */
export async function getAllLiveChannels(
  limit: number = 20,
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent[]> {
  const liveItems = getCatalogItemsByType('vivo');
  
  // Filter out already used content
  const filtered = deduplicationService
    ? liveItems.filter(item => !deduplicationService.isContentUsed(item.id))
    : liveItems;
  
  // Sort by popularity
  const sorted = filtered.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N
  const topItems = sorted.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToLiveContent(item, deduplicationService)));
}

/**
 * Get content by genre
 */
export async function getContentByGenre(
  genre: string,
  limit: number = 10,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem[]> {
  const allItems = getAllCatalogItems();
  
  // Filter by genre (case insensitive)
  const genreLower = genre.toLowerCase();
  const filtered = allItems.filter(item => 
    item.genero.some(g => g.toLowerCase().includes(genreLower)) &&
    (item.tipo === 'pelicula' || item.tipo === 'episodio')
  );
  
  // Filter out already used content
  const deduplicated = deduplicationService
    ? filtered.filter(item => !deduplicationService.isContentUsed(item.id))
    : filtered;
  
  // Sort by popularity
  const sorted = deduplicated.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N
  const topItems = sorted.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToRecommendedItem(item, deduplicationService)));
}

/**
 * Get live content by genre
 */
export async function getLiveByGenre(
  genre: string,
  limit: number = 10,
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent[]> {
  const liveItems = getCatalogItemsByType('vivo');
  
  // Filter by genre (case insensitive)
  const genreLower = genre.toLowerCase();
  const filtered = liveItems.filter(item => 
    item.genero.some(g => g.toLowerCase().includes(genreLower))
  );
  
  // Filter out already used content
  const deduplicated = deduplicationService
    ? filtered.filter(item => !deduplicationService.isContentUsed(item.id))
    : filtered;
  
  // Sort by popularity
  const sorted = deduplicated.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N
  const topItems = sorted.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToLiveContent(item, deduplicationService)));
}

/**
 * Get live content by multiple moods
 */
export async function getLiveByMoods(
  moodIds: string[],
  limit: number = 5,
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent[]> {
  // Get all items for selected moods
  const allMoodItems: CatalogItem[] = [];
  moodIds.forEach(moodId => {
    const items = getCatalogItemsByMood(moodId);
    allMoodItems.push(...items);
  });
  
  // Remove duplicates by ID
  const uniqueItems = Array.from(
    new Map(allMoodItems.map(item => [item.id, item])).values()
  );
  
  // Filter to only live content
  const liveItems = uniqueItems.filter(item => item.tipo === 'vivo');
  
  // Filter out already used content
  const filtered = deduplicationService
    ? liveItems.filter(item => !deduplicationService.isContentUsed(item.id))
    : liveItems;
  
  // Sort by popularity
  const sorted = filtered.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N
  const topItems = sorted.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToLiveContent(item, deduplicationService)));
}

/**
 * Get live highlight by multiple moods
 */
export async function getLiveHighlightByMoods(
  moodIds: string[],
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent | null> {
  // Get all items for selected moods
  const allMoodItems: CatalogItem[] = [];
  moodIds.forEach(moodId => {
    const items = getCatalogItemsByMood(moodId);
    allMoodItems.push(...items);
  });
  
  // Remove duplicates by ID
  const uniqueItems = Array.from(
    new Map(allMoodItems.map(item => [item.id, item])).values()
  );
  
  // Filter to only live content
  const liveItems = uniqueItems.filter(item => item.tipo === 'vivo');
  
  if (liveItems.length === 0) return null;
  
  // Filter out already used content
  const filtered = deduplicationService
    ? liveItems.filter(item => !deduplicationService.isContentUsed(item.id))
    : liveItems;
  
  if (filtered.length === 0) return null;
  
  // Sort by popularity and get the top one
  const sorted = filtered.sort((a, b) => b.popularidad - a.popularidad);
  const highlight = sorted[0];
  
  return catalogItemToLiveContent(highlight, deduplicationService);
}

/**
 * Get all available genres from catalog
 */
export function getAvailableGenres(): string[] {
  const allItems = getAllCatalogItems();
  const genresSet = new Set<string>();
  
  allItems.forEach(item => {
    item.genero.forEach(g => genresSet.add(g));
  });
  
  return Array.from(genresSet).sort();
}

/**
 * Build dynamic categories for home page
 */
export async function buildHomeCategories(
  deduplicationService?: ImageDeduplicationService,
  selectedMoods?: string[]
): Promise<ContentCategory[]> {
  const categories: ContentCategory[] = [];
  
  // If moods are selected, create mood-specific categories
  if (selectedMoods && selectedMoods.length > 0) {
    return buildMoodCategories(selectedMoods, deduplicationService);
  }
  
  // 1. TV en vivo
  const liveChannels = await getAllLiveChannels(20, deduplicationService);
  if (liveChannels.length > 0) {
    categories.push({
      id: 'tv-en-vivo',
      title: 'TV en vivo',
      subtitle: 'Todos los canales disponibles ahora',
      items: liveChannels,
      type: 'live',
    });
  }
  
  // 2. Top 10 pelÃ­culas mÃ¡s vistas hoy
  const topMovies = await getTopMovies(10, deduplicationService);
  if (topMovies.length > 0) {
    categories.push({
      id: 'top-peliculas',
      title: 'Top 10 pelÃ­culas mÃ¡s vistas hoy',
      subtitle: 'Las pelÃ­culas mÃ¡s populares del momento',
      items: topMovies,
      type: 'movies',
    });
  }
  
  // 3. Top 10 series mÃ¡s vistas hoy
  const topSeries = await getTopSeries(10, deduplicationService);
  if (topSeries.length > 0) {
    categories.push({
      id: 'top-series',
      title: 'Top 10 series mÃ¡s vistas hoy',
      subtitle: 'Las series mÃ¡s populares del momento',
      items: topSeries,
      type: 'series',
    });
  }
  
  // 4. Recomendadas para vos (mixed content)
  const allItems = getAllCatalogItems()
    .filter(item => item.tipo === 'pelicula' || item.tipo === 'episodio');
  
  const filtered = deduplicationService
    ? allItems.filter(item => !deduplicationService.isContentUsed(item.id))
    : allItems;
  
  const recommended = filtered
    .sort((a, b) => b.popularidad - a.popularidad)
    .slice(0, 10);
  
  const recommendedItems = await Promise.all(
    recommended.map(item => catalogItemToRecommendedItem(item, deduplicationService))
  );
  
  if (recommendedItems.length > 0) {
    categories.push({
      id: 'recomendadas',
      title: 'Recomendadas para vos',
      subtitle: 'Contenido seleccionado segÃºn tus gustos',
      items: recommendedItems,
      type: 'mixed',
    });
  }
  
  return categories;
}

/**
 * Build mood-specific categories
 */
export async function buildMoodCategories(
  moodIds: string[],
  deduplicationService?: ImageDeduplicationService
): Promise<ContentCategory[]> {
  const categories: ContentCategory[] = [];
  
  // Get all content for selected moods
  const allMoodItems: CatalogItem[] = [];
  moodIds.forEach(moodId => {
    const items = getCatalogItemsByMood(moodId);
    allMoodItems.push(...items);
  });
  
  // Remove duplicates by ID
  const uniqueItems = Array.from(
    new Map(allMoodItems.map(item => [item.id, item])).values()
  );
  
  // 1. TV en vivo segÃºn mood
  const liveItems = uniqueItems.filter(item => item.tipo === 'vivo');
  const filteredLive = deduplicationService
    ? liveItems.filter(item => !deduplicationService.isContentUsed(item.id))
    : liveItems;
  
  const sortedLive = filteredLive.sort((a, b) => b.popularidad - a.popularidad);
  const topLive = sortedLive.slice(0, 15);
  const liveContent = await Promise.all(
    topLive.map(item => catalogItemToLiveContent(item, deduplicationService))
  );
  
  if (liveContent.length > 0) {
    categories.push({
      id: 'tv-en-vivo-mood',
      title: 'TV en vivo para tu mood',
      subtitle: 'Canales que coinciden con tu estado de ánimo',
      items: liveContent,
      type: 'live',
    });
  }
  
  // 2. Películas según mood
  const movieItems = uniqueItems.filter(item => item.tipo === 'pelicula');
  const filteredMovies = deduplicationService
    ? movieItems.filter(item => !deduplicationService.isContentUsed(item.id))
    : movieItems;
  
  const sortedMovies = filteredMovies.sort((a, b) => b.popularidad - a.popularidad);
  const topMovies = sortedMovies.slice(0, 10);
  const movieContent = await Promise.all(
    topMovies.map(item => catalogItemToRecommendedItem(item, deduplicationService))
  );
  
  if (movieContent.length > 0) {
    categories.push({
      id: 'peliculas-mood',
      title: 'Películas para tu mood',
      subtitle: 'Las mejores películas según tu estado de ánimo',
      items: movieContent,
      type: 'movies',
    });
  }
  
  // 3. Series según mood
  const episodeItems = uniqueItems.filter(item => item.tipo === 'episodio');
  
  // Group by series
  const seriesMap = new Map<string, CatalogItem>();
  episodeItems.forEach(episode => {
    const seriesName = episode.serie || episode.titulo;
    if (!seriesMap.has(seriesName)) {
      seriesMap.set(seriesName, episode);
    } else {
      const existing = seriesMap.get(seriesName)!;
      if (episode.popularidad > existing.popularidad) {
        seriesMap.set(seriesName, episode);
      }
    }
  });
  
  const uniqueSeries = Array.from(seriesMap.values());
  const filteredSeries = deduplicationService
    ? uniqueSeries.filter(item => !deduplicationService.isContentUsed(item.id))
    : uniqueSeries;
  
  const sortedSeries = filteredSeries.sort((a, b) => b.popularidad - a.popularidad);
  const topSeries = sortedSeries.slice(0, 10);
  const seriesContent = await Promise.all(
    topSeries.map(item => catalogItemToRecommendedItem(item, deduplicationService))
  );
  
  if (seriesContent.length > 0) {
    categories.push({
      id: 'series-mood',
      title: 'Series para tu mood',
      subtitle: 'Las mejores series según tu estado de ánimo',
      items: seriesContent,
      type: 'series',
    });
  }
  
  // 4. Top por mood específico (usando el nombre del mood)
  // Mapeo de mood IDs a nombres amigables
  const moodNames: Record<string, string> = {
    'alta_intensidad': 'Alta Intensidad',
    'relajado': 'Contenido Relajado',
    'nostalgico': 'Clásicos',
    'divertido': 'Comedia',
    'tenso': 'Suspenso',
    'romantico': 'Romance',
    'inspirador': 'Inspirador',
    'oscuro': 'Terror',
    'informativo': 'Documentales',
    'familiar': 'Familiar',
    'action': 'Acción',
    'comedy': 'Comedia',
    'drama': 'Drama',
    'horror': 'Terror',
    'scifi': 'Ciencia Ficción',
    'crime': 'Crimen',
    'sports': 'Deportes',
    'true-story': 'Historias Reales',
    'music': 'Música',
    'binge': 'Maratón',
    'quick': 'Contenido Corto',
  };
  
  // Usar el primer mood como categoría principal
  const primaryMood = moodIds[0];
  const moodName = moodNames[primaryMood] || primaryMood;
  
  // Obtener contenido mixto para esta categoría
  const mixedContent = [...movieContent, ...seriesContent]
    .sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0))
    .slice(0, 10);
  
  if (mixedContent.length > 0) {
    categories.push({
      id: `top-${primaryMood}`,
      title: `Top ${moodName}`,
      subtitle: `Lo mejor de ${moodName.toLowerCase()} para vos`,
      items: mixedContent,
      type: 'mixed',
    });
  }
  
  return categories;
}



