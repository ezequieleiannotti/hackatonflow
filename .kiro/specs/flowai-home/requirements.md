# Requirements Document

## Introduction

FlowAI Home es una home personalizada para la plataforma de streaming Flow que utiliza AWS Kiro para generar recomendaciones de contenido basadas en inteligencia artificial. El sistema analiza el historial de visualización del usuario, sus preferencias y el contexto temporal para presentar una experiencia personalizada que incluye contenido en vivo, recomendaciones de series y películas, y continuación de contenido previamente iniciado. La funcionalidad "Sorpréndeme" permite a los usuarios seleccionar hasta 3 mood options (estados de ánimo o preferencias momentáneas) que reordenan dinámicamente todas las secciones de contenido para adaptarse a cómo se sienten en ese momento.

## Glossary

- **FlowAI_Home**: La página principal personalizada de la plataforma Flow
- **Kiro_Service**: El servicio de AWS Kiro que genera recomendaciones personalizadas mediante IA
- **User_Profile**: Perfil del usuario que contiene géneros favoritos, historial de visualización y métricas de precisión
- **Watch_History**: Registro de contenido visualizado por el usuario con timestamps y porcentaje completado
- **Recommendation_Engine**: Componente que procesa datos del usuario y genera recomendaciones vía Kiro
- **Live_Content**: Contenido de transmisión en vivo (canales de TV, eventos deportivos)
- **Content_Card**: Representación visual de una pieza de contenido (serie, película, canal)
- **Hero_Section**: Sección principal superior con saludo personalizado
- **Surprise_Me_Modal**: Modal interactivo que permite al usuario seleccionar hasta 3 mood options para personalizar recomendaciones
- **Mood_Options**: Opciones de estado de ánimo/preferencias del usuario (acción, comedia, drama, etc.)
- **Dynamic_Reordering**: Reordenamiento de todas las secciones basado en las mood options seleccionadas
- **Continue_Watching**: Sección que muestra contenido no completado del usuario
- **Recommendation_Explanation**: Texto que explica por qué se recomienda un contenido específico
- **Accuracy_Score**: Porcentaje que indica la precisión de las recomendaciones del sistema
- **Fallback_Content**: Contenido genérico mostrado cuando Kiro no responde o el usuario es nuevo
- **ISR_Cache**: Caché de Incremental Static Regeneration de Next.js
- **Authentication_Service**: Sistema de autenticación existente de Flow que provee el User ID

## Requirements

### Requirement 1: Personalized Home Page Display

**User Story:** As a Flow user, I want to see a personalized home page when I log in, so that I can quickly access content relevant to my interests.

#### Acceptance Criteria

1. WHEN a user accesses the home page, THE FlowAI_Home SHALL retrieve the User_Profile from the database
2. WHEN a user accesses the home page, THE FlowAI_Home SHALL display a personalized greeting with the user's name and current time context
3. THE FlowAI_Home SHALL display a "Sorpréndeme" button in the Hero_Section that triggers mood-based content discovery
4. THE FlowAI_Home SHALL display exactly 7 sections: Hero_Section, Live_Now_Highlight, Live_Channels_Row, Trending_Bar, Continue_Watching, Recommended_Content, and Profile_Bar
5. WHEN the User_Profile contains Watch_History, THE FlowAI_Home SHALL request personalized recommendations from the Kiro_Service
6. WHERE the user is new without Watch_History, THE FlowAI_Home SHALL display Fallback_Content with popular trending items

### Requirement 2: AI-Powered Recommendations via Kiro

**User Story:** As a Flow user, I want to receive AI-generated content recommendations, so that I discover content that matches my preferences.

#### Acceptance Criteria

1. WHEN requesting recommendations, THE Recommendation_Engine SHALL send User_Profile and Watch_History to the Kiro_Service
2. WHEN the user has selected Mood_Options via Surprise_Me_Modal, THE Recommendation_Engine SHALL include the selected mood tags in the request to the Kiro_Service
3. THE Recommendation_Engine SHALL set a timeout of 1500 milliseconds for Kiro_Service requests
4. IF the Kiro_Service does not respond within 1500 milliseconds, THEN THE Recommendation_Engine SHALL serve cached recommendations from the ISR_Cache
5. WHEN the Kiro_Service returns recommendations, THE Recommendation_Engine SHALL include a Recommendation_Explanation for each item
6. THE Recommendation_Engine SHALL return exactly 5 content recommendations for the Recommended_Content section
7. WHEN the Kiro_Service returns an error, THE Recommendation_Engine SHALL log the error and serve Fallback_Content

### Requirement 3: Live Content Prioritization

**User Story:** As a Flow user, I want to see live content that is relevant to me, so that I don't miss events I care about.

#### Acceptance Criteria

1. WHEN displaying live content, THE FlowAI_Home SHALL request live channel rankings from the Kiro_Service based on User_Profile
2. THE FlowAI_Home SHALL display the most relevant Live_Content as the Live_Now_Highlight
3. THE FlowAI_Home SHALL display 4 to 5 additional live channels in the Live_Channels_Row ordered by relevance
4. WHEN a Live_Content item has high viewership, THE FlowAI_Home SHALL display the current viewer count
5. THE FlowAI_Home SHALL include a Recommendation_Explanation for each live channel indicating why it was selected
6. WHEN no personalized live content is available, THE FlowAI_Home SHALL display trending live content

### Requirement 4: Continue Watching Functionality

**User Story:** As a Flow user, I want to resume watching content I started, so that I can continue from where I left off.

#### Acceptance Criteria

1. WHEN a user has incomplete content in Watch_History, THE FlowAI_Home SHALL display the Continue_Watching section
2. THE Continue_Watching section SHALL display up to 3 most recently watched incomplete items
3. WHEN displaying a Continue_Watching item, THE FlowAI_Home SHALL show a progress bar indicating completion percentage
4. WHEN displaying a Continue_Watching item, THE FlowAI_Home SHALL show remaining time in minutes
5. THE FlowAI_Home SHALL order Continue_Watching items by most recently accessed timestamp
6. WHERE the user has no incomplete content, THE FlowAI_Home SHALL hide the Continue_Watching section

### Requirement 5: User Profile Display and Accuracy Tracking

**User Story:** As a Flow user, I want to see my viewing profile and recommendation accuracy, so that I understand how the system learns my preferences.

#### Acceptance Criteria

1. THE FlowAI_Home SHALL display the Profile_Bar section showing the user's initials avatar
2. THE Profile_Bar SHALL display up to 5 favorite genres from the User_Profile
3. THE Profile_Bar SHALL display the Accuracy_Score as a percentage
4. WHEN the user interacts with recommended content, THE FlowAI_Home SHALL update the Accuracy_Score calculation
5. THE Accuracy_Score SHALL be calculated based on the ratio of completed recommended content to total recommended content viewed
6. WHERE the user has fewer than 10 recommendation interactions, THE Profile_Bar SHALL display "Aprendiendo tus gustos" instead of Accuracy_Score

### Requirement 6: Trending Content Display

**User Story:** As a Flow user, I want to see what content is trending, so that I can discover popular content in real-time.

#### Acceptance Criteria

1. THE FlowAI_Home SHALL display the Trending_Bar section with the most trending content item
2. WHEN content has more than 5000 concurrent viewers, THE Trending_Bar SHALL display that content
3. THE Trending_Bar SHALL display the current viewer count for the trending content
4. THE Trending_Bar SHALL update trending content every 300 seconds via ISR_Cache revalidation
5. WHEN multiple items are trending, THE Trending_Bar SHALL display the item with the highest viewer count

### Requirement 7: Performance and Caching

**User Story:** As a Flow user, I want the home page to load quickly, so that I can start watching content without delay.

#### Acceptance Criteria

1. THE FlowAI_Home SHALL complete initial page load within 2000 milliseconds
2. THE FlowAI_Home SHALL use ISR_Cache with a revalidation period between 300 and 600 seconds
3. WHEN serving from ISR_Cache, THE FlowAI_Home SHALL display cached content immediately while revalidating in the background
4. THE FlowAI_Home SHALL preload thumbnail images for the first 3 Content_Card items in each section
5. WHEN the Kiro_Service is unavailable, THE FlowAI_Home SHALL serve the most recent ISR_Cache version without blocking page load

### Requirement 8: Authentication Integration

**User Story:** As a Flow user, I want the home page to recognize me automatically, so that I see my personalized content without additional login steps.

#### Acceptance Criteria

1. WHEN a user accesses the home page, THE FlowAI_Home SHALL retrieve the user ID from the Authentication_Service
2. IF the Authentication_Service indicates no authenticated user, THEN THE FlowAI_Home SHALL redirect to the login page
3. WHEN the user ID is retrieved, THE FlowAI_Home SHALL use it to fetch the User_Profile from the database
4. THE FlowAI_Home SHALL maintain the authentication session throughout the user's browsing session

### Requirement 9: Responsive Mobile-First Design

**User Story:** As a Flow user on mobile, I want the home page to work seamlessly on my device, so that I have a great experience regardless of screen size.

#### Acceptance Criteria

1. THE FlowAI_Home SHALL render all sections in a single-column layout on screens smaller than 768 pixels wide
2. THE FlowAI_Home SHALL enable horizontal scrolling for Live_Channels_Row, Continue_Watching, and Recommended_Content sections
3. WHEN displaying Content_Card items on mobile, THE FlowAI_Home SHALL maintain a minimum card width of 110 pixels
4. THE FlowAI_Home SHALL scale text sizes proportionally for screens smaller than 768 pixels wide
5. THE FlowAI_Home SHALL ensure touch targets for interactive elements are at least 44 pixels in height

### Requirement 10: Database Schema for User Data

**User Story:** As the system, I need to store user profiles and watch history, so that I can generate personalized recommendations.

#### Acceptance Criteria

1. THE FlowAI_Home SHALL store User_Profile records in PostgreSQL with fields: user_id, name, favorite_genres, accuracy_score, created_at, updated_at
2. THE FlowAI_Home SHALL store Watch_History records in PostgreSQL with fields: id, user_id, content_id, content_type, progress_percentage, remaining_minutes, last_watched_at
3. WHEN a user watches content, THE FlowAI_Home SHALL create or update a Watch_History record with the current progress
4. THE FlowAI_Home SHALL index Watch_History by user_id and last_watched_at for efficient querying
5. WHEN calculating Accuracy_Score, THE FlowAI_Home SHALL query Watch_History for completed recommended content

### Requirement 11: Onboarding for New Users

**User Story:** As a new Flow user without viewing history, I want to see relevant content immediately, so that I can start exploring the platform.

#### Acceptance Criteria

1. WHERE a user has no Watch_History, THE FlowAI_Home SHALL display a welcome message in the Hero_Section
2. WHERE a user has no Watch_History, THE FlowAI_Home SHALL display Fallback_Content with top trending items across all genres
3. WHERE a user has no Watch_History, THE Profile_Bar SHALL display "Nuevo usuario" and "Empezá a mirar para personalizar tu experiencia"
4. WHEN a new user watches their first 3 pieces of content, THE FlowAI_Home SHALL begin requesting personalized recommendations from the Kiro_Service
5. WHERE a user has fewer than 3 Watch_History entries, THE FlowAI_Home SHALL blend Fallback_Content with early personalized recommendations

### Requirement 12: Error Handling and Graceful Degradation

**User Story:** As a Flow user, I want the home page to work even when services are unavailable, so that I can still browse content.

#### Acceptance Criteria

1. IF the Kiro_Service is unavailable, THEN THE FlowAI_Home SHALL serve cached recommendations from ISR_Cache
2. IF the database is unavailable, THEN THE FlowAI_Home SHALL display an error message and Fallback_Content
3. WHEN an error occurs during page load, THE FlowAI_Home SHALL log the error with context (user_id, timestamp, error_type)
4. IF thumbnail images fail to load, THEN THE FlowAI_Home SHALL display a placeholder icon for the Content_Card
5. THE FlowAI_Home SHALL continue rendering all sections even if individual sections encounter errors
6. WHEN the Authentication_Service is unavailable, THE FlowAI_Home SHALL display a maintenance message

### Requirement 13: API Proxy for Kiro Service

**User Story:** As the system, I need to securely communicate with AWS Kiro, so that I can generate recommendations without exposing credentials to the client.

#### Acceptance Criteria

1. THE FlowAI_Home SHALL implement Next.js API Routes as a proxy to the Kiro_Service
2. THE API proxy SHALL authenticate requests to the Kiro_Service using AWS credentials stored in environment variables
3. WHEN the client requests recommendations, THE API proxy SHALL forward the request to the Kiro_Service with proper authentication
4. THE API proxy SHALL validate that incoming requests contain a valid user_id before forwarding to the Kiro_Service
5. THE API proxy SHALL return Kiro_Service responses to the client in JSON format
6. IF the Kiro_Service returns an error, THEN THE API proxy SHALL return a 503 status code with an error message

### Requirement 14: Content Metadata Integration

**User Story:** As a Flow user, I want to see rich information about content, so that I can make informed viewing decisions.

#### Acceptance Criteria

1. WHEN displaying a Content_Card, THE FlowAI_Home SHALL show the content title, thumbnail, and Recommendation_Explanation
2. WHEN displaying Live_Content, THE FlowAI_Home SHALL show the channel name, current program, time slot, and live indicator
3. THE FlowAI_Home SHALL retrieve content metadata from the CDN using content_id
4. WHEN thumbnail URLs are unavailable, THE FlowAI_Home SHALL display a category-appropriate placeholder icon
5. THE FlowAI_Home SHALL display content type indicators (movie, series, live, documentary) on each Content_Card

### Requirement 15: "Sorpréndeme" Interactive Mood Selection

**User Story:** As a Flow user, I want to select my current mood and preferences, so that the system can surprise me with content that matches how I feel right now.

#### Acceptance Criteria

1. THE Hero_Section SHALL display a "Sorpréndeme" button instead of "Modo Para Vos"
2. WHEN the user clicks "Sorpréndeme", THE FlowAI_Home SHALL display the Surprise_Me_Modal with the question "¿Para qué estás hoy?"
3. THE Surprise_Me_Modal SHALL display exactly 13 Mood_Options with their corresponding emojis:
   - 💥 Una buena de acción
   - 😂 Tengo ganas de reírme un rato
   - 🎬 Volver al videoclub
   - 👪 Para ver en familia
   - 🥺 Necesito un buen drama
   - 😨 Terror del bueno
   - 🤯 Basado en hechos reales
   - 🧐 Un poco de misterio y suspenso
   - 😍 Historias de amor
   - 🎙 Quiero musicalizar mi día
   - 🕵 Quiero ver un policial atrapante
   - 🤖 Historias futuristas y de otros mundos
   - 📹 Full documentales
4. THE Surprise_Me_Modal SHALL allow the user to select a minimum of 1 and a maximum of 3 Mood_Options
5. WHEN the user selects more than 3 Mood_Options, THE Surprise_Me_Modal SHALL disable unselected options and display a message "Máximo 3 opciones"
6. THE Surprise_Me_Modal SHALL display a "Dejate sorprender" confirmation button that becomes enabled after selecting at least 1 Mood_Option
7. WHEN the user confirms their Mood_Options selection, THE FlowAI_Home SHALL send the selected options to the Kiro_Service for mood-based reordering
8. WHEN the Kiro_Service returns mood-based recommendations, THE FlowAI_Home SHALL reorder ALL sections (Hero_Section, Live_Now_Highlight, Live_Channels_Row, Trending_Bar, Continue_Watching, Recommended_Content, Profile_Bar) based on the selected Mood_Options
9. THE FlowAI_Home SHALL prioritize content matching the selected Mood_Options in the Recommended_Content section
10. THE FlowAI_Home SHALL update the Live_Channels_Row to show live content relevant to the selected Mood_Options
11. THE FlowAI_Home SHALL display a visual indicator in the Hero_Section showing the currently active Mood_Options (e.g., "Sorprendiendo con: 💥 Acción, 😂 Comedia")
12. THE FlowAI_Home SHALL store the selected Mood_Options in the user session for the duration of the browsing session
13. THE FlowAI_Home SHALL provide a way to clear or change the Mood_Options selection and return to default personalized recommendations

### Requirement 16: Dynamic Content Reordering Based on Mood

**User Story:** As a Flow user who selected mood options, I want to see all content sections reorganized to match my current mood, so that I can quickly find content that fits how I feel.

#### Acceptance Criteria

1. WHEN the user selects Mood_Options via Surprise_Me_Modal, THE Kiro_Service SHALL receive the selected mood tags along with User_Profile and Watch_History
2. THE Kiro_Service SHALL return a complete reordered recommendation set that includes:
   - Reordered Recommended_Content (5 items matching mood)
   - Reordered Live_Channels_Row (4-5 channels matching mood)
   - Updated Live_Now_Highlight (most relevant live content for mood)
   - Mood-filtered Trending_Bar content
3. THE FlowAI_Home SHALL apply Dynamic_Reordering to the Recommended_Content section, showing content that matches at least one of the selected Mood_Options first
4. THE FlowAI_Home SHALL apply Dynamic_Reordering to the Live_Channels_Row, prioritizing live channels with programming that matches the selected Mood_Options
5. THE FlowAI_Home SHALL update the Live_Now_Highlight to show the highest-ranked live content matching the selected Mood_Options
6. THE Continue_Watching section SHALL remain unchanged by mood selection, always showing the user's incomplete content ordered by recency
7. THE Profile_Bar section SHALL remain unchanged by mood selection, always showing the user's overall profile and accuracy
8. WHEN no content matches the selected Mood_Options in a section, THE FlowAI_Home SHALL display the next best available content with a note "No encontramos contenido exacto para tu mood, pero esto te puede gustar"
9. THE FlowAI_Home SHALL update the Recommendation_Explanation for each reordered item to reflect why it matches the selected Mood_Options (e.g., "Porque elegiste 💥 Acción")
10. WHEN the user clears the Mood_Options selection, THE FlowAI_Home SHALL revert all sections to the default personalized recommendations based on Watch_History only
