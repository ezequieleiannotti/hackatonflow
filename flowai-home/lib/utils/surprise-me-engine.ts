/**
 * Enhanced Surprise Me Engine
 * Uses catalog data with emotion, popularity, genre, and tags for smart recommendations
 */

import { MoodOption, RecommendedItem, LiveContent } from '../types';
import { 
  CatalogItem, 
  getAllCatalogItems, 
  catalogItemToRecommendedItem,
  catalogItemToLiveContent,
  MOOD_TO_EMOTION_MAP 
} from './catalog-loader';

/**
 * Scoring weights for recommendation algorithm
 */
const SCORING_WEIGHTS = {
  emotion: 0.4,      // 40% - Primary mood match
  popularity: 0.3,   // 30% - Content popularity
  genre: 0.2,        // 20% - Genre match
  freshness: 0.1,    // 10% - Recent content
};

/**
 * Enhanced mood to emotion mapping with additional metadata
 */
interface MoodMapping {
  emotions: string[];
  genres: string[];
  minPopularity?: number;
  maxDuration?: number;
  tags?: string[];
}

export const ENHANCED_MOOD_MAP: Record<string, MoodMapping> = {
  action: {
    emotions: ['alta_intensidad', 'tenso'],
    genres: ['Accion', 'Aventura', 'Thriller'],
    minPopularity: 60,
  },
  comedy: {
    emotions: ['divertido', 'relajado'],
    genres: ['Comedia', 'Comedia romantica'],
    minPopularity: 50,
  },
  classic: {
    emotions: ['nostalgico'],
    genres: ['Drama', 'Clasico'],
    tags: ['clasico', 'retro'],
  },
  family: {
    emotions: ['familiar', 'relajado'],
    genres: ['Familiar', 'Animacion', 'Aventura'],
    minPopularity: 55,
  },
  drama: {
    emotions: ['tenso', 'oscuro', 'inspirador'],
    genres: ['Drama', 'Drama historico'],
    minPopularity: 60,
  },
  horror: {
    emotions: ['tenso', 'oscuro'],
    genres: ['Terror', 'Suspenso', 'Thriller'],
    minPopularity: 55,
  },
  'true-story': {
    emotions: ['informativo', 'tenso', 'inspirador'],
    genres: ['Documental', 'Drama', 'Biografico'],
    tags: ['basado-en-hechos-reales', 'biografia', 'historia-real'],
  },
  mystery: {
    emotions: ['tenso', 'oscuro'],
    genres: ['Suspenso', 'Thriller', 'Misterio'],
    minPopularity: 60,
  },
  romance: {
    emotions: ['romantico', 'relajado'],
    genres: ['Romance', 'Comedia romantica', 'Drama'],
    minPopularity: 50,
  },
  music: {
    emotions: ['inspirador', 'relajado', 'divertido'],
    genres: ['Musical', 'Musica', 'Documental'],
    tags: ['musica', 'concierto', 'musical'],
  },
  crime: {
    emotions: ['tenso', 'oscuro'],
    genres: ['Policial', 'Thriller', 'Suspenso'],
    minPopularity: 65,
  },
  scifi: {
    emotions: ['alta_intensidad', 'tenso'],
    genres: ['Ciencia ficcion', 'Fantasia', 'Aventura'],
    minPopularity: 60,
  },
  documentary: {
    emotions: ['informativo', 'inspirador'],
    genres: ['Documental'],
    minPopularity: 50,
  },
  // New mood options based on catalog emotions
  relaxed: {
    emotions: ['relajado'],
    genres: ['Comedia', 'Romance', 'Familiar'],
    maxDuration: 120,
  },
  intense: {
    emotions: ['alta_intensidad', 'tenso'],
    genres: ['Accion', 'Thriller', 'Terror'],
    minPopularity: 65,
  },
  inspiring: {
    emotions: ['inspirador'],
    genres: ['Drama', 'Biografico', 'Deportes'],
    minPopularity: 60,
  },
  dark: {
    emotions: ['oscuro'],
    genres: ['Terror', 'Thriller', 'Drama'],
    minPopularity: 60,
  },
};

/**
 * Calculate content score based on mood and catalog data
 */
function calculateContentScore(
  item: CatalogItem,
  moods: MoodOption[],
  allItems: CatalogItem[]
): number {
  let score = 0;
  
  // Get mood mappings for all selected moods
  const moodMappings = moods.map(m => ENHANCED_MOOD_MAP[m.id]).filter(Boolean);
  
  if (moodMappings.length === 0) return 0;
  
  // 1. EMOTION SCORE (40%)
  const allEmotions = moodMappings.flatMap(m => m.emotions);
  const emotionMatch = allEmotions.includes(item.emocion) ? 1 : 0;
  score += emotionMatch * SCORING_WEIGHTS.emotion;
  
  // 2. POPULARITY SCORE (30%)
  // Normalize popularity (0-100) to 0-1
  const popularityScore = item.popularidad / 100;
  score += popularityScore * SCORING_WEIGHTS.popularity;
  
  // 3. GENRE SCORE (20%)
  const allGenres = moodMappings.flatMap(m => m.genres);
  const genreMatch = item.genero.some(g => 
    allGenres.some(mg => g.toLowerCase().includes(mg.toLowerCase()))
  );
  score += (genreMatch ? 1 : 0) * SCORING_WEIGHTS.genre;
  
  // 4. FRESHNESS SCORE (10%)
  const currentYear = new Date().getFullYear();
  const yearDiff = currentYear - item.anio_produccion;
  const freshnessScore = Math.max(0, 1 - (yearDiff / 10)); // Decay over 10 years
  score += freshnessScore * SCORING_WEIGHTS.freshness;
  
  // BONUS: Tag matching
  const allTags = moodMappings.flatMap(m => m.tags || []);
  if (allTags.length > 0) {
    const tagMatch = item.tags.some(t => 
      allTags.some(mt => t.toLowerCase().includes(mt.toLowerCase()))
    );
    if (tagMatch) score += 0.1; // 10% bonus
  }
  
  // BONUS: Multiple mood match
  if (moods.length > 1) {
    const emotionMatches = moods.filter(mood => {
      const mapping = ENHANCED_MOOD_MAP[mood.id];
      return mapping && mapping.emotions.includes(item.emocion);
    }).length;
    
    if (emotionMatches > 1) {
      score += 0.15; // 15% bonus for matching multiple moods
    }
  }
  
  return score;
}

/**
 * Filter content based on mood constraints
 */
function filterByMoodConstraints(
  items: CatalogItem[],
  moods: MoodOption[]
): CatalogItem[] {
  const moodMappings = moods.map(m => ENHANCED_MOOD_MAP[m.id]).filter(Boolean);
  
  if (moodMappings.length === 0) return items;
  
  return items.filter(item => {
    // Check minimum popularity
    const minPop = Math.max(...moodMappings.map(m => m.minPopularity || 0));
    if (minPop > 0 && item.popularidad < minPop) return false;
    
    // Check maximum duration
    const maxDur = Math.min(...moodMappings.map(m => m.maxDuration || Infinity));
    if (maxDur < Infinity && item.duracion_min > maxDur) return false;
    
    return true;
  });
}

/**
 * Get diverse content by ensuring variety in genres and emotions
 */
function ensureDiversity(
  items: CatalogItem[],
  limit: number
): CatalogItem[] {
  const selected: CatalogItem[] = [];
  const usedGenres = new Set<string>();
  const usedEmotions = new Set<string>();
  
  // First pass: prioritize unique combinations
  for (const item of items) {
    if (selected.length >= limit) break;
    
    const hasUniqueGenre = !item.genero.every(g => usedGenres.has(g));
    const hasUniqueEmotion = !usedEmotions.has(item.emocion);
    
    if (hasUniqueGenre || hasUniqueEmotion) {
      selected.push(item);
      item.genero.forEach(g => usedGenres.add(g));
      usedEmotions.add(item.emocion);
    }
  }
  
  // Second pass: fill remaining slots with highest scores
  for (const item of items) {
    if (selected.length >= limit) break;
    if (!selected.includes(item)) {
      selected.push(item);
    }
  }
  
  return selected;
}

/**
 * Get enhanced content recommendations based on moods
 */
export function getEnhancedContentByMoods(
  moods: MoodOption[],
  limit: number = 10
): RecommendedItem[] {
  if (moods.length === 0) return [];
  
  const allItems = getAllCatalogItems();
  
  // Filter to movies and episodes only
  const contentItems = allItems.filter(
    item => item.tipo === 'pelicula' || item.tipo === 'episodio'
  );
  
  // Apply mood constraints
  const filtered = filterByMoodConstraints(contentItems, moods);
  
  // Calculate scores for all items
  const scored = filtered.map(item => ({
    item,
    score: calculateContentScore(item, moods, allItems),
  }));
  
  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);
  
  // Extract items
  const topItems = scored.map(s => s.item);
  
  // Ensure diversity
  const diverse = ensureDiversity(topItems, limit);
  
  // Convert to RecommendedItem with enhanced explanations
  return diverse.map(item => {
    const recommended = catalogItemToRecommendedItem(item);
    
    // Generate smart explanation
    let explanation = '';
    
    if (moods.length === 1) {
      explanation = `${moods[0].emoji} ${moods[0].label}`;
    } else {
      const moodLabels = moods.map(m => m.emoji).join(' ');
      explanation = `${moodLabels} Combina tus moods`;
    }
    
    // Add popularity indicator
    if (item.popularidad >= 80) {
      explanation += ' · 🔥 Muy popular';
    } else if (item.popularidad >= 70) {
      explanation += ' · ⭐ Popular';
    }
    
    // Add rating info
    if (item.rating) {
      explanation += ` · ${item.rating}`;
    }
    
    return {
      ...recommended,
      explanation,
      matchPercentage: Math.round(
        calculateContentScore(item, moods, allItems) * 100
      ),
    };
  });
}

/**
 * Get enhanced live channels based on moods
 */
export function getEnhancedLiveChannelsByMoods(
  moods: MoodOption[],
  limit: number = 15 // Aumentado de 5 a 15
): LiveContent[] {
  if (moods.length === 0) return [];
  
  const allItems = getAllCatalogItems();
  
  // Filter to live content only
  const liveItems = allItems.filter(item => item.tipo === 'vivo');
  
  // Apply mood constraints
  const filtered = filterByMoodConstraints(liveItems, moods);
  
  // Calculate scores
  const scored = filtered.map(item => ({
    item,
    score: calculateContentScore(item, moods, allItems),
  }));
  
  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);
  
  // Take top N
  const topItems = scored.slice(0, limit).map(s => s.item);
  
  // Convert to LiveContent with enhanced explanations
  return topItems.map(item => {
    const live = catalogItemToLiveContent(item);
    
    let explanation = '';
    if (moods.length === 1) {
      explanation = `${moods[0].emoji} ${moods[0].label}`;
    } else {
      explanation = `${moods.map(m => m.emoji).join(' ')} Combina tus moods`;
    }
    
    if (item.popularidad >= 80) {
      explanation += ' · 🔥 En vivo ahora';
    }
    
    return {
      ...live,
      explanation,
    };
  });
}

/**
 * Get content statistics for selected moods
 */
export function getMoodStatistics(moods: MoodOption[]): {
  totalMatches: number;
  byEmotion: Record<string, number>;
  byGenre: Record<string, number>;
  avgPopularity: number;
} {
  if (moods.length === 0) {
    return {
      totalMatches: 0,
      byEmotion: {},
      byGenre: {},
      avgPopularity: 0,
    };
  }
  
  const allItems = getAllCatalogItems();
  const filtered = filterByMoodConstraints(allItems, moods);
  
  const byEmotion: Record<string, number> = {};
  const byGenre: Record<string, number> = {};
  let totalPopularity = 0;
  
  filtered.forEach(item => {
    // Count emotions
    byEmotion[item.emocion] = (byEmotion[item.emocion] || 0) + 1;
    
    // Count genres
    item.genero.forEach(g => {
      byGenre[g] = (byGenre[g] || 0) + 1;
    });
    
    totalPopularity += item.popularidad;
  });
  
  return {
    totalMatches: filtered.length,
    byEmotion,
    byGenre,
    avgPopularity: filtered.length > 0 ? totalPopularity / filtered.length : 0,
  };
}
