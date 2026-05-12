/**
 * Mock data utilities for FlowAI Home
 * Now using real catalog data from catalogo_flowIA.json
 */

import { 
  LiveContent, 
  WatchHistoryItem, 
  RecommendedItem, 
  TrendingItem,
  ProfileResponse 
} from '../types';
import {
  getLiveHighlight,
  getLiveChannels,
  getRecommendedContent,
  getMockContinueWatching,
  getRecommendedContentByMood,
  getAllCatalogItems,
} from './catalog-loader';

export const mockProfile: ProfileResponse = {
  userId: 'user-123',
  name: 'Martín',
  favoriteGenres: ['Fútbol', 'Noticias', 'Dramas', 'Thrillers', 'Documentales'],
  accuracyScore: 87,
  isNewUser: false,
};

// Helper function to get mock live highlight
export async function getMockLiveHighlight(): Promise<LiveContent> {
  const highlight = await getLiveHighlight();
  return highlight || {
    id: 'live-1',
    title: 'No hay contenido en vivo',
    channelName: 'Flow',
    channelLogo: '',
    currentProgram: 'No hay contenido en vivo',
    timeSlot: '',
    viewerCount: 0,
    explanation: '',
    isLive: false,
  };
}

// Helper function to get mock live channels
export async function getMockLiveChannels(): Promise<LiveContent[]> {
  return getLiveChannels(5);
}

// Helper function to get mock continue watching
export async function getMockContinueWatchingItems(): Promise<WatchHistoryItem[]> {
  return getMockContinueWatching();
}

// Helper function to get mock recommended
export async function getMockRecommended(): Promise<RecommendedItem[]> {
  return getRecommendedContent(5);
}

// Get a trending item from the catalog (most popular)
const allItems = getAllCatalogItems();
const mostPopular = allItems.reduce((prev, current) => 
  current.popularidad > prev.popularidad ? current : prev
);

export const mockTrending: TrendingItem = {
  id: mostPopular.id,
  title: mostPopular.titulo,
  viewerCount: mostPopular.popularidad * 100,
  contentType: mostPopular.tipo === 'pelicula' ? 'movie' : mostPopular.tipo === 'episodio' ? 'series' : 'live',
};

// Mock data for mood-based recommendations using real catalog
export async function getMockMoodRecommendations(moodId: string): Promise<RecommendedItem[]> {
  return getRecommendedContentByMood(moodId, 5);
}
