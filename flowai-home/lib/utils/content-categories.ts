/**
 * Content Categories System
 * Provides organized content sections for the home page
 */

import { RecommendedItem, LiveContent, WatchHistoryItem } from '../types';
import {
  CatalogItem,
  getAllCatalogItems,
  getCatalogItemsByType,
  catalogItemToRecommendedItem,
  catalogItemToLiveContent,
} from './catalog-loader';

export interface ContentCategory {
  id: string;
  title: string;
  subtitle: string;
  items: RecommendedItem[] | LiveContent[] | WatchHistoryItem[];
  type: 'recommended' | 'live' | 'history';
}

/**
 * Get Top 10 most viewed movies today
 */
export async function getTopMoviesToday(limit: number = 10): Promise<RecommendedItem[]> {
  const movies = getCatalogItemsByType('pelicula');
  
  // Sort by popularity (simulating "most viewed today")
  const sorted = movies
    .filter(m => !m.genero.includes('Documental'))
    .sort((a, b) => b.popularidad - a.popularidad);
  
  const topMovies = sorted.slice(0, limit);
  const items = await Promise.all(topMovies.map(catalogItemToRecommendedItem));
  
  return items.map((item, index) => ({
    ...item,
    explanation: `#${index + 1} más vista hoy`,
  }));
}

/**
 * Get Top 10 most viewed series today
 */
export async function getTopSeriesToday(limit: number = 10): Promise<RecommendedItem[]> {
  const series = getCatalogItemsByType('episodio');
  
  // Sort by popularity
  const sorted = series.sort((a, b) => b.popularidad - a.popularidad);
  
  // Group by series name and take one episode per series
  const seriesMap = new Map<string, CatalogItem>();
  sorted.forEach(item => {
    if (item.serie && !seriesMap.has(item.serie)) {
      seriesMap.set(item.serie, item);
    }
  });
  
  const topSeries = Array.from(seriesMap.values()).slice(0, limit);
  const items = await Promise.all(topSeries.map(catalogItemToRecommendedItem));
  
  return items.map((item, index) => ({
    ...item,
    explanation: `#${index + 1} más vista hoy`,
  }));
}

/**
 * Get My Channels (user's favorite channels based on watch history)
 */
export async function getMyChannels(limit: number = 10): Promise<LiveContent[]> {
  const liveContent = getCatalogItemsByType('vivo');
  
  // Sort by popularity (simulating user preference)
  const sorted = liveContent.sort((a, b) => b.popularidad - a.popularidad);
  
  const topChannels = sorted.slice(0, limit);
  const items = await Promise.all(topChannels.map(catalogItemToLiveContent));
  
  return items.map(item => ({
    ...item,
    explanation: 'Tu canal favorito',
  }));
}

/**
 * Get Live TV content (all live channels)
 */
export async function getLiveTVContent(limit: number = 20): Promise<LiveContent[]> {
  const liveContent = getCatalogItemsByType('vivo');
  
  // Sort by viewer count (popularity)
  const sorted = liveContent.sort((a, b) => b.popularidad - a.popularidad);
  
  const channels = sorted.slice(0, limit);
  return Promise.all(channels.map(catalogItemToLiveContent));
}

/**
 * Get Replay Last 24h (recent live content that can be replayed)
 */
export async function getReplayLast24h(limit: number = 10): Promise<RecommendedItem[]> {
  const liveContent = getCatalogItemsByType('vivo');
  
  // Sort by popularity
  const sorted = liveContent.sort((a, b) => b.popularidad - a.popularidad);
  
  const replayItems = sorted.slice(0, limit);
  const items = await Promise.all(replayItems.map(async (item) => {
    const recommended = await catalogItemToRecommendedItem(item);
    return {
      ...recommended,
      explanation: 'Disponible para replay',
      contentType: 'live' as const,
    };
  }));
  
  return items;
}

/**
 * Get My Movies and Series (personalized based on user profile)
 */
export async function getMyMoviesAndSeries(
  favoriteGenres: string[],
  limit: number = 15
): Promise<RecommendedItem[]> {
  const allContent = getAllCatalogItems();
  
  // Filter movies and series
  const content = allContent.filter(
    item => item.tipo === 'pelicula' || item.tipo === 'episodio'
  );
  
  // Score based on genre match
  const scored = content.map(item => {
    let score = item.popularidad;
    
    // Boost score if genre matches user favorites
    const genreMatch = item.genero.some(g =>
      favoriteGenres.some(fg => 
        g.toLowerCase().includes(fg.toLowerCase()) ||
        fg.toLowerCase().includes(g.toLowerCase())
      )
    );
    
    if (genreMatch) {
      score += 30; // Significant boost for genre match
    }
    
    return { item, score };
  });
  
  // Sort by score
  scored.sort((a, b) => b.score - a.score);
  
  const topItems = scored.slice(0, limit).map(s => s.item);
  const items = await Promise.all(topItems.map(catalogItemToRecommendedItem));
  
  return items.map(item => ({
    ...item,
    explanation: 'Basado en tus gustos',
  }));
}

/**
 * Get Recommended for You (AI-powered recommendations)
 */
export async function getRecommendedForYou(
  favoriteGenres: string[],
  watchHistory: WatchHistoryItem[],
  limit: number = 15
): Promise<RecommendedItem[]> {
  const allContent = getAllCatalogItems();
  
  // Filter movies and series
  const content = allContent.filter(
    item => item.tipo === 'pelicula' || item.tipo === 'episodio'
  );
  
  // Advanced scoring algorithm
  const scored = content.map(item => {
    let score = item.popularidad * 0.5; // Base score from popularity
    
    // Genre matching (40% weight)
    const genreMatch = item.genero.some(g =>
      favoriteGenres.some(fg => 
        g.toLowerCase().includes(fg.toLowerCase()) ||
        fg.toLowerCase().includes(g.toLowerCase())
      )
    );
    if (genreMatch) score += 40;
    
    // Emotion diversity (20% weight)
    const emotionScore = {
      'alta_intensidad': 20,
      'tenso': 18,
      'divertido': 16,
      'inspirador': 15,
      'romantico': 14,
      'informativo': 12,
      'relajado': 10,
      'oscuro': 8,
      'nostalgico': 6,
      'familiar': 5,
    };
    score += emotionScore[item.emocion as keyof typeof emotionScore] || 0;
    
    // Recency bonus (10% weight)
    const currentYear = new Date().getFullYear();
    const yearDiff = currentYear - item.anio_produccion;
    if (yearDiff <= 2) score += 10;
    else if (yearDiff <= 5) score += 5;
    
    // Rating bonus
    if (item.rating === 'R' || item.rating === 'PG-13') score += 5;
    
    return { item, score };
  });
  
  // Sort by score
  scored.sort((a, b) => b.score - a.score);
  
  const topItems = scored.slice(0, limit).map(s => s.item);
  const items = await Promise.all(topItems.map(catalogItemToRecommendedItem));
  
  return items.map((item, index) => ({
    ...item,
    explanation: `${item.matchPercentage}% match · Recomendado para vos`,
    matchPercentage: Math.min(99, 70 + Math.floor((limit - index) / limit * 29)),
  }));
}

/**
 * Get Subscriptions that enhance your experience
 */
export async function getSubscriptionRecommendations(limit: number = 6): Promise<{
  id: string;
  name: string;
  description: string;
  price: string;
  benefits: string[];
  imageUrl: string;
}[]> {
  // Mock subscription data
  return [
    {
      id: 'sub-1',
      name: 'Flow Premium',
      description: 'Acceso ilimitado a todo el contenido',
      price: '$2.999/mes',
      benefits: ['Sin publicidad', '4K Ultra HD', 'Descargas offline'],
      imageUrl: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=500&h=300&fit=crop',
    },
    {
      id: 'sub-2',
      name: 'ESPN+',
      description: 'Todos los deportes en vivo',
      price: '$1.499/mes',
      benefits: ['Deportes en vivo', 'Contenido exclusivo', 'Replays ilimitados'],
      imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&h=300&fit=crop',
    },
    {
      id: 'sub-3',
      name: 'HBO Max',
      description: 'Series y películas premium',
      price: '$1.799/mes',
      benefits: ['Estrenos exclusivos', 'Contenido HBO', 'Sin publicidad'],
      imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=300&fit=crop',
    },
    {
      id: 'sub-4',
      name: 'Paramount+',
      description: 'Películas y series de Paramount',
      price: '$999/mes',
      benefits: ['Películas recientes', 'Series originales', 'Deportes'],
      imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&h=300&fit=crop',
    },
    {
      id: 'sub-5',
      name: 'Star+',
      description: 'Contenido exclusivo de Disney',
      price: '$1.299/mes',
      benefits: ['Series Star', 'Películas Disney', 'Deportes ESPN'],
      imageUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=500&h=300&fit=crop',
    },
    {
      id: 'sub-6',
      name: 'Flow Kids',
      description: 'Contenido seguro para niños',
      price: '$599/mes',
      benefits: ['Control parental', 'Contenido educativo', 'Sin publicidad'],
      imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=500&h=300&fit=crop',
    },
  ].slice(0, limit);
}

/**
 * Get all categories for the home page
 */
export async function getAllCategories(
  favoriteGenres: string[],
  watchHistory: WatchHistoryItem[]
): Promise<ContentCategory[]> {
  const [
    liveTV,
    myChannels,
    replay24h,
    topMovies,
    continueWatching,
    topSeries,
    myContent,
    recommended,
  ] = await Promise.all([
    getLiveTVContent(10),
    getMyChannels(8),
    getReplayLast24h(10),
    getTopMoviesToday(10),
    Promise.resolve(watchHistory), // Continue watching comes from actual history
    getTopSeriesToday(10),
    getMyMoviesAndSeries(favoriteGenres, 15),
    getRecommendedForYou(favoriteGenres, watchHistory, 15),
  ]);

  return [
    {
      id: 'live-tv',
      title: 'TV en vivo',
      subtitle: 'Canales transmitiendo ahora',
      items: liveTV,
      type: 'live',
    },
    {
      id: 'my-channels',
      title: 'Mis canales',
      subtitle: 'Tus canales favoritos',
      items: myChannels,
      type: 'live',
    },
    {
      id: 'replay-24h',
      title: 'Reviví las últimas 24 h en la tele',
      subtitle: 'Contenido disponible para replay',
      items: replay24h,
      type: 'recommended',
    },
    {
      id: 'top-movies',
      title: 'Top 10 películas más vistas hoy',
      subtitle: 'Las películas más populares del momento',
      items: topMovies,
      type: 'recommended',
    },
    {
      id: 'continue-watching',
      title: 'Continuar viendo',
      subtitle: 'Retomá donde lo dejaste',
      items: continueWatching,
      type: 'history',
    },
    {
      id: 'top-series',
      title: 'Top 10 series más vistas hoy',
      subtitle: 'Las series más populares del momento',
      items: topSeries,
      type: 'recommended',
    },
    {
      id: 'my-content',
      title: 'Mis pelis y series',
      subtitle: 'Contenido seleccionado según tus gustos',
      items: myContent,
      type: 'recommended',
    },
    {
      id: 'recommended',
      title: 'Recomendadas para vos',
      subtitle: `Basado en tu perfil · ${favoriteGenres.slice(0, 3).join(', ').toLowerCase()}`,
      items: recommended,
      type: 'recommended',
    },
  ];
}
