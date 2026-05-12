/**
 * Catalog loader utility for FlowAI Home
 * Loads and processes the real catalog data from catalogo_flowIA.json
 */

import catalogData from '../../../catalogo_flowIA.json';
import { LiveContent, RecommendedItem, WatchHistoryItem } from '../types';
import { getContentImage, getPlaceholderImage } from './image-service';
import { getSportsEventImage, getChannelLogo } from './sports-image-service';
import { ImageDeduplicationService } from './image-deduplication';

// Catalog item interface matching the JSON structure
export interface CatalogItem {
  id: string;
  tipo: 'pelicula' | 'episodio' | 'vivo';
  titulo: string;
  titulo_original: string;
  tipo_show: string;
  subtipo_vivo: string | null;
  canal: string | null;
  genero: string[];
  subgenero: string | null;
  formato: string;
  duracion_min: number;
  duracion_exacta: string;
  tags: string[];
  emocion: string;
  popularidad: number;
  fecha_publicacion: string;
  anio_produccion: number;
  sinopsis_corta: string;
  sinopsis_larga: string;
  rating: string;
  audiencia: string;
  pais_origen: string;
  categoria: string;
  estudio: string;
  distribuidor: string;
  proveedor: string;
  elenco: string[] | null;
  director: string | null;
  serie: string | null;
  temporada: number | null;
  episodio: number | null;
  emision: {
    inicio: string;
    fin: string;
    recurrente: boolean;
    frecuencia: string | null;
    canal_numero: string;
    canal_id: string;
  } | null;
  poster: string;
  variantes_streaming: Array<{
    id: string;
    protocolo: string;
    encriptacion: string;
    mime: string;
    url: string;
  }>;
}

export interface Catalog {
  version: string;
  generado: string;
  total: number;
  resumen: {
    peliculas: number;
    episodios: number;
    vivo: number;
  };
  schema_emociones: string[];
  catalogo: CatalogItem[];
}

// Load the catalog
const catalog: Catalog = catalogData as Catalog;

/**
 * Map mood IDs to catalog emotions
 */
export const MOOD_TO_EMOTION_MAP: Record<string, string[]> = {
  // Emociones directas (mapeo 1:1)
  'alta_intensidad': ['alta_intensidad'],
  'relajado': ['relajado'],
  'nostalgico': ['nostalgico'],
  'divertido': ['divertido'],
  'tenso': ['tenso'],
  'romantico': ['romantico'],
  'inspirador': ['inspirador'],
  'oscuro': ['oscuro'],
  'informativo': ['informativo'],
  'familiar': ['familiar'],
  
  // Géneros (mapeo a múltiples emociones)
  'action': ['alta_intensidad', 'tenso'],
  'comedy': ['divertido', 'relajado'],
  'drama': ['tenso', 'inspirador'],
  'horror': ['oscuro', 'tenso'],
  'scifi': ['alta_intensidad', 'tenso'],
  'crime': ['tenso', 'oscuro'],
  'sports': ['alta_intensidad', 'tenso'],
  
  // Actividades
  'true-story': ['informativo', 'inspirador', 'tenso'],
  'music': ['inspirador'], // Solo inspirador, filtraremos por género también
  'binge': ['tenso', 'divertido', 'inspirador'],
  'quick': ['divertido', 'relajado'],
};

/**
 * Map mood IDs to catalog genres (for additional filtering)
 */
export const MOOD_TO_GENRE_MAP: Record<string, string[]> = {
  'music': ['Musica', 'Recital', 'Musical'],
  'sports': ['Deportes', 'Fútbol', 'Tenis', 'Basketball'],
  'true-story': ['Documental', 'Biografía'],
};

/**
 * Get catalog items by mood (with genre filtering when applicable)
 */
export function getCatalogItemsByMood(moodId: string): CatalogItem[] {
  const emotions = MOOD_TO_EMOTION_MAP[moodId] || [];
  const genres = MOOD_TO_GENRE_MAP[moodId];
  
  // Filter by emotions
  let items = getCatalogItemsByEmotions(emotions);
  
  // If mood has genre filter, apply it
  if (genres && genres.length > 0) {
    items = items.filter(item => 
      item.genero.some(g => genres.some(mg => g.toLowerCase().includes(mg.toLowerCase())))
    );
  }
  
  return items;
}

/**
 * Get all catalog items
 */
export function getAllCatalogItems(): CatalogItem[] {
  return catalog.catalogo;
}

/**
 * Get catalog items by type
 */
export function getCatalogItemsByType(tipo: 'pelicula' | 'episodio' | 'vivo'): CatalogItem[] {
  return catalog.catalogo.filter(item => item.tipo === tipo);
}

/**
 * Get catalog items by emotion
 */
export function getCatalogItemsByEmotion(emotion: string): CatalogItem[] {
  return catalog.catalogo.filter(item => item.emocion === emotion);
}

/**
 * Get catalog items by multiple emotions
 */
export function getCatalogItemsByEmotions(emotions: string[]): CatalogItem[] {
  return catalog.catalogo.filter(item => emotions.includes(item.emocion));
}

/**
 * Convert catalog item to LiveContent
 */
export async function catalogItemToLiveContent(
  item: CatalogItem, 
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent> {
  let imageUrl: string | null = null;

  // For live content, use sports-specific images
  if (item.tipo === 'vivo') {
    imageUrl = getSportsEventImage(item.titulo, item.canal || item.estudio, item.id);
  } else {
    // For non-live content, try TMDB
    imageUrl = await getContentImage(
      item.titulo,
      item.titulo_original,
      item.anio_produccion,
      item.tipo
    );
  }

  const finalImageUrl = imageUrl || getPlaceholderImage('live', item.titulo);

  // Mark as used if deduplication service is provided
  if (deduplicationService) {
    deduplicationService.markAsUsed(item.id, finalImageUrl);
  }

  return {
    id: item.id,
    title: item.titulo,
    channelName: item.canal || item.estudio,
    channelLogo: getChannelLogo(item.canal || item.estudio),
    currentProgram: item.titulo,
    timeSlot: item.emision 
      ? `${item.tipo_show} · ${new Date(item.emision.inicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} - ${new Date(item.emision.fin).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`
      : `${item.tipo_show} · ${item.duracion_exacta}`,
    viewerCount: item.popularidad * 100, // Convert popularity to viewer count
    explanation: `Porque te gusta ${item.genero[0]?.toLowerCase()}`,
    thumbnailUrl: finalImageUrl,
    isLive: item.tipo === 'vivo',
  };
}

/**
 * Convert catalog item to RecommendedItem
 */
export async function catalogItemToRecommendedItem(
  item: CatalogItem,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem> {
  const contentTypeMap: Record<string, 'movie' | 'series' | 'live' | 'documentary'> = {
    pelicula: item.genero.includes('Documental') ? 'documentary' : 'movie',
    episodio: 'series',
    vivo: 'live',
  };

  const contentType = contentTypeMap[item.tipo] || 'movie';

  // Try to get real image from TMDB
  const imageUrl = await getContentImage(
    item.titulo,
    item.titulo_original,
    item.anio_produccion,
    item.tipo
  );

  const finalImageUrl = imageUrl || getPlaceholderImage(contentType, item.titulo);

  // Mark as used if deduplication service is provided
  if (deduplicationService) {
    deduplicationService.markAsUsed(item.id, finalImageUrl);
  }

  return {
    id: item.id,
    title: item.titulo,
    thumbnailUrl: finalImageUrl,
    explanation: `${item.popularidad}% para vos`,
    matchPercentage: item.popularidad,
    contentType,
  };
}

/**
 * Get live channels sorted by popularity
 */
export async function getLiveChannels(
  limit: number = 5,
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent[]> {
  const liveItems = getCatalogItemsByType('vivo');
  
  // Sort by popularity descending
  const sorted = liveItems.sort((a, b) => b.popularidad - a.popularidad);
  
  // Filter out already used content if deduplication service is provided
  const filtered = deduplicationService
    ? sorted.filter(item => !deduplicationService.isContentUsed(item.id))
    : sorted;
  
  // Take top N and convert to LiveContent
  const topItems = filtered.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToLiveContent(item, deduplicationService)));
}

/**
 * Get live highlight (most popular live content)
 */
export async function getLiveHighlight(
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent | null> {
  const liveItems = getCatalogItemsByType('vivo');
  
  if (liveItems.length === 0) return null;
  
  // Sort by popularity and filter out used content
  const sorted = liveItems.sort((a, b) => b.popularidad - a.popularidad);
  const filtered = deduplicationService
    ? sorted.filter(item => !deduplicationService.isContentUsed(item.id))
    : sorted;
  
  if (filtered.length === 0) return null;
  
  // Get most popular available live item
  const highlight = filtered[0];
  
  return catalogItemToLiveContent(highlight, deduplicationService);
}

/**
 * Get recommended content (movies and episodes)
 */
export async function getRecommendedContent(
  limit: number = 5,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem[]> {
  const movies = getCatalogItemsByType('pelicula');
  const episodes = getCatalogItemsByType('episodio');
  
  // Combine and sort by popularity
  const combined = [...movies, ...episodes].sort((a, b) => b.popularidad - a.popularidad);
  
  // Filter out already used content if deduplication service is provided
  const filtered = deduplicationService
    ? combined.filter(item => !deduplicationService.isContentUsed(item.id))
    : combined;
  
  // Take top N and convert to RecommendedItem
  const topItems = filtered.slice(0, limit);
  return Promise.all(topItems.map(item => catalogItemToRecommendedItem(item, deduplicationService)));
}

/**
 * Get recommended content by mood
 */
export async function getRecommendedContentByMood(
  moodId: string, 
  limit: number = 5,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem[]> {
  const items = getCatalogItemsByMood(moodId);
  
  // Filter to only movies and episodes
  const filtered = items.filter(item => item.tipo === 'pelicula' || item.tipo === 'episodio');
  
  // Filter out already used content if deduplication service is provided
  const deduplicated = deduplicationService
    ? filtered.filter(item => !deduplicationService.isContentUsed(item.id))
    : filtered;
  
  // Sort by popularity
  const sorted = deduplicated.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N and convert to RecommendedItem
  const topItems = sorted.slice(0, limit);
  const recommendations = await Promise.all(topItems.map(item => catalogItemToRecommendedItem(item, deduplicationService)));
  
  // Update explanation to mention the mood
  return recommendations.map(recommended => ({
    ...recommended,
    explanation: `Porque elegiste este mood`,
  }));
}

/**
 * Get live channels by mood
 */
export async function getLiveChannelsByMood(
  moodId: string, 
  limit: number = 15,
  deduplicationService?: ImageDeduplicationService
): Promise<LiveContent[]> {
  const items = getCatalogItemsByMood(moodId);
  
  // Filter to only live content
  const filtered = items.filter(item => item.tipo === 'vivo');
  
  // Filter out already used content if deduplication service is provided
  const deduplicated = deduplicationService
    ? filtered.filter(item => !deduplicationService.isContentUsed(item.id))
    : filtered;
  
  // Sort by popularity
  const sorted = deduplicated.sort((a, b) => b.popularidad - a.popularidad);
  
  // Take top N and convert to LiveContent
  const topItems = sorted.slice(0, limit);
  const liveChannels = await Promise.all(topItems.map(item => catalogItemToLiveContent(item, deduplicationService)));
  
  return liveChannels.map(live => ({
    ...live,
    explanation: `Porque elegiste este mood`,
  }));
}

/**
 * Get mock continue watching items (using catalog data)
 */
export async function getMockContinueWatching(
  deduplicationService?: ImageDeduplicationService
): Promise<WatchHistoryItem[]> {
  const items = getAllCatalogItems();
  
  // Filter out already used content if deduplication service is provided
  const availableItems = deduplicationService
    ? items.filter(item => !deduplicationService.isContentUsed(item.id))
    : items;
  
  // Get 3 random items for continue watching
  const shuffled = availableItems.sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 3);
  
  const watchItems = await Promise.all(
    selected.map(async (item, index) => {
      const imageUrl = await getContentImage(
        item.titulo,
        item.titulo_original,
        item.anio_produccion,
        item.tipo
      );

      const contentType = item.tipo === 'pelicula' 
        ? (item.genero.includes('Documental') ? 'documentary' : 'movie')
        : item.tipo === 'episodio' 
        ? 'series' 
        : 'live';

      const finalImageUrl = imageUrl || getPlaceholderImage(contentType as any, item.titulo);

      // Mark as used if deduplication service is provided
      if (deduplicationService) {
        deduplicationService.markAsUsed(item.id, finalImageUrl);
      }

      return {
        id: `watch-${item.id}`,
        contentId: item.id,
        title: item.titulo,
        thumbnailUrl: finalImageUrl,
        progressPercentage: [65, 30, 15][index],
        remainingMinutes: [40, 37, 12][index],
        lastWatchedAt: new Date(),
        contentType: contentType as any,
      };
    })
  );
  
  return watchItems;
}

export default catalog;
