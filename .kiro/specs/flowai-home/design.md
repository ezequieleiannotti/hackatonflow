# Design Document: FlowAI Home

## Overview

FlowAI Home is a personalized streaming home page built with Next.js 15, React 19, and TypeScript that leverages AWS Kiro for AI-powered content recommendations. The system provides a mobile-first, responsive interface that adapts content presentation based on user viewing history, real-time context (time of day, trending content), and user-selected mood preferences through the "Sorpréndeme" feature.

### Key Features

- **AI-Powered Personalization**: Integration with AWS Kiro for intelligent content recommendations
- **Mood-Based Discovery**: Interactive "Sorpréndeme" modal allowing users to select 1-3 mood options that dynamically reorder all content sections
- **Live Content Prioritization**: Real-time ranking of live TV channels based on user preferences and viewing patterns
- **Continue Watching**: Seamless resumption of incomplete content with progress tracking
- **Performance Optimization**: ISR caching strategy with 300-600 second revalidation for sub-2-second page loads
- **Graceful Degradation**: Fallback mechanisms for new users and service unavailability

### Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes (serverless functions)
- **Database**: PostgreSQL (user profiles, watch history)
- **AI Service**: AWS Kiro (recommendation engine)
- **Caching**: Next.js ISR (Incremental Static Regeneration)
- **Authentication**: Existing Flow authentication service integration

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Browser/Mobile App]
    end
    
    subgraph "Next.js Application"
        AppRouter[App Router]
        HomePage[Home Page Component]
        SurpriseModal[Surprise Me Modal]
        APIProxy[API Routes Proxy]
        ISRCache[ISR Cache Layer]
    end
    
    subgraph "External Services"
        AuthService[Flow Auth Service]
        KiroService[AWS Kiro Service]
        CDN[Content CDN]
    end
    
    subgraph "Data Layer"
        PostgreSQL[(PostgreSQL DB)]
    end
    
    Browser --> AppRouter
    AppRouter --> HomePage
    HomePage --> SurpriseModal
    HomePage --> APIProxy
    APIProxy --> KiroService
    APIProxy --> PostgreSQL
    HomePage --> ISRCache
    ISRCache --> PostgreSQL
    HomePage --> CDN
    AppRouter --> AuthService
    
    style KiroService fill:#00e5a0
    style SurpriseModal fill:#00e5a0
    style ISRCache fill:#ffa500
```

### Request Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant NextJS
    participant ISRCache
    participant APIProxy
    participant Kiro
    participant PostgreSQL
    
    User->>Browser: Access /home
    Browser->>NextJS: GET /home
    NextJS->>ISRCache: Check cache
    
    alt Cache Hit (< 300s old)
        ISRCache-->>Browser: Return cached page
        NextJS->>PostgreSQL: Fetch user data (background)
        NextJS->>APIProxy: Request recommendations (background)
        APIProxy->>Kiro: Get recommendations (1.5s timeout)
    else Cache Miss or Stale
        NextJS->>PostgreSQL: Fetch user profile & history
        NextJS->>APIProxy: Request recommendations
        APIProxy->>Kiro: Get recommendations (1.5s timeout)
        alt Kiro responds
            Kiro-->>APIProxy: Recommendations
            APIProxy-->>NextJS: Formatted response
        else Kiro timeout
            APIProxy-->>NextJS: Fallback content
        end
        NextJS-->>Browser: Render personalized page
        NextJS->>ISRCache: Update cache
    end
    
    Browser-->>User: Display FlowAI Home
```

### Mood-Based Reordering Flow

```mermaid
sequenceDiagram
    participant User
    participant SurpriseModal
    participant HomePage
    participant APIProxy
    participant Kiro
    
    User->>HomePage: Click "Sorpréndeme"
    HomePage->>SurpriseModal: Open modal
    SurpriseModal-->>User: Display 13 mood options
    User->>SurpriseModal: Select 1-3 moods
    User->>SurpriseModal: Click "Dejate sorprender"
    SurpriseModal->>HomePage: Pass selected moods
    HomePage->>APIProxy: POST /api/recommendations {moods, userId}
    APIProxy->>Kiro: Request mood-based recommendations
    Kiro-->>APIProxy: Reordered content for all sections
    APIProxy-->>HomePage: Mood-filtered recommendations
    HomePage->>HomePage: Reorder all sections
    HomePage-->>User: Display mood-personalized content
```

## Components and Interfaces

### Component Hierarchy

```
app/
├── layout.tsx (Root layout with auth check)
├── page.tsx (Home page - server component)
└── home/
    ├── HeroSection.tsx
    ├── SurpriseMeModal.tsx
    ├── LiveNowHighlight.tsx
    ├── LiveChannelsRow.tsx
    ├── TrendingBar.tsx
    ├── ContinueWatching.tsx
    ├── RecommendedContent.tsx
    ├── ProfileBar.tsx
    └── ContentCard.tsx
```

### Core Components

#### 1. HeroSection Component

**Purpose**: Display personalized greeting, time context, and "Sorpréndeme" button

**Props**:
```typescript
interface HeroSectionProps {
  userName: string;
  currentTime: Date;
  activeMoods?: MoodOption[];
  onSurpriseMeClick: () => void;
}
```

**State**:
- None (controlled by parent)

**Behavior**:
- Displays greeting based on time of day (Buenos días/Buenas tardes/Buenas noches)
- Shows active mood indicators when moods are selected
- Triggers modal on button click

#### 2. SurpriseMeModal Component

**Purpose**: Interactive modal for mood selection with 1-3 option limit

**Props**:
```typescript
interface SurpriseMeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedMoods: MoodOption[]) => void;
}

interface MoodOption {
  id: string;
  label: string;
  emoji: string;
}
```

**State**:
```typescript
const [selectedMoods, setSelectedMoods] = useState<MoodOption[]>([]);
const [isConfirmEnabled, setIsConfirmEnabled] = useState(false);
```

**Behavior**:
- Displays 13 mood options with emojis
- Enforces 1-3 selection limit
- Disables unselected options when 3 are selected
- Enables confirm button only when at least 1 mood is selected
- Calls onConfirm with selected moods array

**Mood Options**:
```typescript
const MOOD_OPTIONS: MoodOption[] = [
  { id: 'action', label: 'Una buena de acción', emoji: '💥' },
  { id: 'comedy', label: 'Tengo ganas de reírme un rato', emoji: '😂' },
  { id: 'classic', label: 'Volver al videoclub', emoji: '🎬' },
  { id: 'family', label: 'Para ver en familia', emoji: '👪' },
  { id: 'drama', label: 'Necesito un buen drama', emoji: '🥺' },
  { id: 'horror', label: 'Terror del bueno', emoji: '😨' },
  { id: 'true-story', label: 'Basado en hechos reales', emoji: '🤯' },
  { id: 'mystery', label: 'Un poco de misterio y suspenso', emoji: '🧐' },
  { id: 'romance', label: 'Historias de amor', emoji: '😍' },
  { id: 'music', label: 'Quiero musicalizar mi día', emoji: '🎙' },
  { id: 'crime', label: 'Quiero ver un policial atrapante', emoji: '🕵' },
  { id: 'scifi', label: 'Historias futuristas y de otros mundos', emoji: '🤖' },
  { id: 'documentary', label: 'Full documentales', emoji: '📹' }
];
```

#### 3. LiveNowHighlight Component

**Purpose**: Display the most relevant live content as hero card

**Props**:
```typescript
interface LiveNowHighlightProps {
  content: LiveContent;
}

interface LiveContent {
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
```

**Behavior**:
- Displays large thumbnail with "EN VIVO" badge
- Shows viewer count if > 5000
- Displays recommendation explanation
- Links to content playback

#### 4. LiveChannelsRow Component

**Purpose**: Horizontal scrollable row of 4-5 live channels

**Props**:
```typescript
interface LiveChannelsRowProps {
  channels: LiveContent[];
}
```

**Behavior**:
- Horizontal scroll on mobile
- Displays 4-5 channels ordered by relevance
- Each card shows channel logo, current program, time slot, and explanation

#### 5. ContinueWatching Component

**Purpose**: Display up to 3 incomplete content items with progress

**Props**:
```typescript
interface ContinueWatchingProps {
  items: WatchHistoryItem[];
}

interface WatchHistoryItem {
  id: string;
  contentId: string;
  title: string;
  thumbnailUrl?: string;
  progressPercentage: number;
  remainingMinutes: number;
  lastWatchedAt: Date;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
}
```

**Behavior**:
- Shows progress bar on thumbnail
- Displays remaining time
- Orders by most recent first
- Hidden if no incomplete content

#### 6. RecommendedContent Component

**Purpose**: Display 5 AI-recommended content items

**Props**:
```typescript
interface RecommendedContentProps {
  items: RecommendedItem[];
  sectionTitle: string;
  sectionSubtitle: string;
}

interface RecommendedItem {
  id: string;
  title: string;
  thumbnailUrl?: string;
  explanation: string;
  matchPercentage?: number;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
}
```

**Behavior**:
- Horizontal scrollable row
- Each card shows thumbnail, title, and explanation
- Updates based on mood selection

#### 7. ProfileBar Component

**Purpose**: Display user profile summary and accuracy score

**Props**:
```typescript
interface ProfileBarProps {
  userName: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  isNewUser: boolean;
}
```

**Behavior**:
- Shows user initials avatar
- Displays up to 5 favorite genres
- Shows accuracy percentage or "Aprendiendo tus gustos" for new users

#### 8. ContentCard Component

**Purpose**: Reusable card for displaying content items

**Props**:
```typescript
interface ContentCardProps {
  title: string;
  thumbnailUrl?: string;
  explanation?: string;
  contentType: 'movie' | 'series' | 'live' | 'documentary';
  progressPercentage?: number;
  isLive?: boolean;
  onClick: () => void;
}
```

**Behavior**:
- Displays thumbnail with fallback icon
- Shows content type indicator
- Optional progress bar overlay
- Optional live badge

### API Routes

#### 1. GET /api/recommendations

**Purpose**: Fetch personalized recommendations from Kiro

**Request**:
```typescript
interface RecommendationsRequest {
  userId: string;
  moods?: string[]; // Optional mood tags
}
```

**Response**:
```typescript
interface RecommendationsResponse {
  liveNowHighlight: LiveContent;
  liveChannels: LiveContent[];
  recommendedContent: RecommendedItem[];
  trendingContent?: TrendingItem;
}
```

**Behavior**:
- Validates userId from session
- Fetches user profile and watch history from PostgreSQL
- Calls Kiro service with 1500ms timeout
- Returns cached data on timeout
- Includes mood tags if provided

#### 2. GET /api/watch-history

**Purpose**: Fetch user's watch history for continue watching

**Request**:
```typescript
interface WatchHistoryRequest {
  userId: string;
  limit?: number; // Default 3
}
```

**Response**:
```typescript
interface WatchHistoryResponse {
  items: WatchHistoryItem[];
}
```

**Behavior**:
- Queries PostgreSQL for incomplete content
- Orders by last_watched_at DESC
- Returns up to 3 items

#### 3. POST /api/watch-history

**Purpose**: Update watch progress for content

**Request**:
```typescript
interface UpdateWatchHistoryRequest {
  userId: string;
  contentId: string;
  contentType: string;
  progressPercentage: number;
  remainingMinutes: number;
}
```

**Response**:
```typescript
interface UpdateWatchHistoryResponse {
  success: boolean;
  updatedItem: WatchHistoryItem;
}
```

**Behavior**:
- Creates or updates watch_history record
- Updates last_watched_at timestamp
- Recalculates accuracy score if content was recommended

#### 4. GET /api/profile

**Purpose**: Fetch user profile data

**Request**:
```typescript
interface ProfileRequest {
  userId: string;
}
```

**Response**:
```typescript
interface ProfileResponse {
  userId: string;
  name: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  isNewUser: boolean;
}
```

**Behavior**:
- Queries user_profile table
- Calculates accuracy score from watch history
- Determines if user is new (< 3 watch history entries)

## Data Models

### PostgreSQL Schema

#### user_profile Table

```sql
CREATE TABLE user_profile (
  user_id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  favorite_genres TEXT[], -- Array of genre strings
  accuracy_score DECIMAL(5,2), -- Percentage (0-100)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_profile_user_id ON user_profile(user_id);
```

#### watch_history Table

```sql
CREATE TABLE watch_history (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  content_id VARCHAR(255) NOT NULL,
  content_type VARCHAR(50) NOT NULL, -- 'movie', 'series', 'live', 'documentary'
  progress_percentage DECIMAL(5,2) NOT NULL, -- 0-100
  remaining_minutes INTEGER NOT NULL,
  last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  was_recommended BOOLEAN DEFAULT FALSE,
  was_completed BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES user_profile(user_id) ON DELETE CASCADE
);

CREATE INDEX idx_watch_history_user_id ON watch_history(user_id);
CREATE INDEX idx_watch_history_last_watched ON watch_history(user_id, last_watched_at DESC);
CREATE INDEX idx_watch_history_incomplete ON watch_history(user_id, was_completed) 
  WHERE was_completed = FALSE;
```

### TypeScript Interfaces

```typescript
// User Profile
interface UserProfile {
  userId: string;
  name: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Watch History
interface WatchHistory {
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

// Kiro Request Payload
interface KiroRecommendationRequest {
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
  moods?: string[]; // Optional mood tags from Surprise Me
}

// Kiro Response Payload
interface KiroRecommendationResponse {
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

interface LiveContentRecommendation {
  contentId: string;
  channelName: string;
  currentProgram: string;
  relevanceScore: number;
  viewerCount?: number;
}

interface ContentRecommendation {
  contentId: string;
  title: string;
  contentType: string;
  relevanceScore: number;
  matchPercentage?: number;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before writing correctness properties, I need to analyze the acceptance criteria to determine which are testable as properties.

