/**
 * TypeScript type definitions for FlowAI Home
 */

// User Profile Types
export interface UserProfile {
  userId: string;
  name: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Watch History Types
export interface WatchHistory {
  id: number;
  userId: string;
  contentId: string;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
  progressPercentage: number;
  remainingMinutes: number;
  lastWatchedAt: Date;
  wasRecommended: boolean;
  wasCompleted: boolean;
}

export interface WatchHistoryItem {
  id: string;
  contentId: string;
  title: string;
  thumbnailUrl?: string;
  progressPercentage: number;
  remainingMinutes: number;
  lastWatchedAt: Date;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
}

// Content Types
export interface LiveContent {
  id: string;
  title: string;
  channelName: string;
  channelLogo: string;
  currentProgram: string;
  timeSlot: string;
  viewerCount?: number;
  explanation: string;
  thumbnailUrl?: string;
  isLive: boolean;
}

export interface RecommendedItem {
  id: string;
  title: string;
  thumbnailUrl?: string;
  explanation: string;
  matchPercentage?: number;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
}

export interface TrendingItem {
  id: string;
  title: string;
  viewerCount: number;
  contentType: string;
}

// Mood Options
export interface MoodOption {
  id: string;
  label: string;
  emoji: string;
  category?: 'emotion' | 'genre' | 'activity';
}

export const MOOD_OPTIONS: MoodOption[] = [
  // Emociones directas del catálogo
  { id: 'alta_intensidad', label: 'Alta intensidad y adrenalina', emoji: '💥', category: 'emotion' },
  { id: 'relajado', label: 'Algo relajado para desconectar', emoji: '😌', category: 'emotion' },
  { id: 'nostalgico', label: 'Volver al videoclub', emoji: '🎬', category: 'emotion' },
  { id: 'divertido', label: 'Tengo ganas de reírme un rato', emoji: '😂', category: 'emotion' },
  { id: 'tenso', label: 'Suspenso y tensión', emoji: '😰', category: 'emotion' },
  { id: 'romantico', label: 'Historias de amor', emoji: '😍', category: 'emotion' },
  { id: 'inspirador', label: 'Algo que me inspire', emoji: '✨', category: 'emotion' },
  { id: 'oscuro', label: 'Terror y contenido oscuro', emoji: '😨', category: 'emotion' },
  { id: 'informativo', label: 'Documentales y contenido educativo', emoji: '📹', category: 'emotion' },
  { id: 'familiar', label: 'Para ver en familia', emoji: '👪', category: 'emotion' },
  
  // Géneros específicos
  { id: 'action', label: 'Una buena de acción', emoji: '🔥', category: 'genre' },
  { id: 'comedy', label: 'Comedia ligera', emoji: '🤣', category: 'genre' },
  { id: 'drama', label: 'Un buen drama', emoji: '🥺', category: 'genre' },
  { id: 'horror', label: 'Terror del bueno', emoji: '👻', category: 'genre' },
  { id: 'scifi', label: 'Ciencia ficción y futurismo', emoji: '🤖', category: 'genre' },
  { id: 'crime', label: 'Policiales y crimen', emoji: '🕵️', category: 'genre' },
  { id: 'sports', label: 'Deportes en vivo', emoji: '⚽', category: 'genre' },
  
  // Actividades y contextos
  { id: 'true-story', label: 'Basado en hechos reales', emoji: '🤯', category: 'activity' },
  { id: 'music', label: 'Música y musicales', emoji: '🎙️', category: 'activity' },
  { id: 'binge', label: 'Maratón de series', emoji: '📺', category: 'activity' },
  { id: 'quick', label: 'Algo corto (menos de 90 min)', emoji: '⏱️', category: 'activity' },
];

// Kiro API Types
export interface KiroRecommendationRequest {
  userId: string;
  userProfile: {
    favoriteGenres: string[];
    watchHistory: {
      contentId: string;
      contentType: string;
      completionRate: number;
    }[];
  };
  context: {
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    dayOfWeek: string;
    timestamp: string;
  };
  moods?: string[];
}

export interface KiroRecommendationResponse {
  recommendations: {
    liveContent: {
      highlight: LiveContentRecommendation;
      channels: LiveContentRecommendation[];
    };
    onDemand: ContentRecommendation[];
  };
  explanations: {
    [contentId: string]: string;
  };
}

export interface LiveContentRecommendation {
  contentId: string;
  channelName: string;
  currentProgram: string;
  relevanceScore: number;
  viewerCount?: number;
}

export interface ContentRecommendation {
  contentId: string;
  title: string;
  contentType: string;
  relevanceScore: number;
  matchPercentage?: number;
}

// API Response Types
export interface RecommendationsResponse {
  liveNowHighlight: LiveContent;
  liveChannels: LiveContent[];
  recommendedContent: RecommendedItem[];
  trendingContent?: TrendingItem;
}

export interface ProfileResponse {
  userId: string;
  name: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  isNewUser: boolean;
}

export interface WatchHistoryResponse {
  items: WatchHistoryItem[];
}

export interface UpdateWatchHistoryRequest {
  userId: string;
  contentId: string;
  contentType: string;
  progressPercentage: number;
  remainingMinutes: number;
}

export interface UpdateWatchHistoryResponse {
  success: boolean;
  updatedItem: WatchHistoryItem;
}
