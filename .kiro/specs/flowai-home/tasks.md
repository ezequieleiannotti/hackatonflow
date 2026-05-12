# Implementation Plan: FlowAI Home

## Overview

This implementation plan breaks down the FlowAI Home feature into discrete coding tasks. The approach follows a bottom-up strategy: starting with database schema and infrastructure, then building API routes, followed by UI components, and finally integrating the "Sorpréndeme" mood-based discovery feature. Each task builds incrementally to ensure continuous validation and integration.

## Tasks

- [ ] 1. Set up Next.js 15 project structure and dependencies
  - Initialize Next.js 15 project with App Router and TypeScript
  - Install dependencies: React 19, Tailwind CSS, PostgreSQL client (pg), AWS SDK
  - Configure TypeScript with strict mode and path aliases
  - Set up Tailwind CSS configuration with Flow brand colors
  - Create environment variables template (.env.example) for database and AWS credentials
  - _Requirements: 7.1, 8.1, 13.2_

- [ ] 2. Implement PostgreSQL database schema and migrations
  - [ ] 2.1 Create database migration scripts
    - Write SQL migration for user_profile table with indexes
    - Write SQL migration for watch_history table with indexes
    - Create migration runner script for development and production
    - _Requirements: 10.1, 10.2, 10.4_
  
  - [ ] 2.2 Create TypeScript database client and connection pool
    - Implement PostgreSQL connection pool with environment-based configuration
    - Create database client wrapper with error handling
    - Add connection health check utility
    - _Requirements: 10.1, 12.2_
  
  - [ ] 2.3 Implement data access layer for user_profile
    - Create getUserProfile function with error handling
    - Create updateUserProfile function for accuracy score updates
    - Add createUserProfile function for new users
    - _Requirements: 1.1, 5.1, 10.1_
  
  - [ ] 2.4 Implement data access layer for watch_history
    - Create getWatchHistory function with pagination and filtering
    - Create updateWatchHistory function for progress tracking
    - Add getIncompleteContent function for Continue Watching section
    - _Requirements: 4.1, 10.3, 10.5_

- [ ] 3. Checkpoint - Verify database setup
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Implement AWS Kiro API proxy routes
  - [ ] 4.1 Create /api/recommendations endpoint
    - Implement POST handler that accepts userId and optional moods array
    - Build Kiro request payload with user profile, watch history, and context
    - Add 1500ms timeout with fallback to cached data
    - Format Kiro response to match RecommendationsResponse interface
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 13.1, 13.3_
  
  - [ ] 4.2 Implement Kiro service client module
    - Create AWS Kiro client with credential management from environment variables
    - Implement request formatting for Kiro API
    - Add response parsing and error handling
    - Implement timeout mechanism with Promise.race
    - _Requirements: 13.2, 13.5, 2.3_
  
  - [ ] 4.3 Create /api/watch-history GET endpoint
    - Implement handler to fetch user's incomplete content
    - Add limit parameter (default 3) for pagination
    - Order results by last_watched_at DESC
    - _Requirements: 4.1, 4.2, 4.5_
  
  - [ ] 4.4 Create /api/watch-history POST endpoint
    - Implement handler to create or update watch progress
    - Update last_watched_at timestamp
    - Trigger accuracy score recalculation if content was recommended
    - _Requirements: 10.3, 5.4_
  
  - [ ] 4.5 Create /api/profile GET endpoint
    - Implement handler to fetch user profile data
    - Calculate accuracy score from watch history
    - Determine if user is new (< 3 watch history entries)
    - _Requirements: 1.1, 5.3, 5.5, 5.6_
  
  - [ ]* 4.6 Write integration tests for API routes
    - Test /api/recommendations with and without moods
    - Test /api/watch-history GET and POST endpoints
    - Test /api/profile endpoint
    - Test error handling and timeout scenarios
    - _Requirements: 2.3, 2.7, 12.1, 12.3_

- [ ] 5. Checkpoint - Verify API routes functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement core UI components
  - [ ] 6.1 Create ContentCard component
    - Implement component with thumbnail, title, and explanation display
    - Add content type indicator badge
    - Add optional progress bar overlay for Continue Watching
    - Add optional live badge for live content
    - Implement fallback icon for missing thumbnails
    - _Requirements: 14.1, 14.4, 14.5_
  
  - [ ] 6.2 Create HeroSection component
    - Implement personalized greeting with time-based context (Buenos días/tardes/noches)
    - Add "Sorpréndeme" button with click handler
    - Display active mood indicators when moods are selected
    - _Requirements: 1.2, 1.3, 15.1, 15.11_
  
  - [ ] 6.3 Create ProfileBar component
    - Display user initials avatar
    - Show up to 5 favorite genres
    - Display accuracy score or "Aprendiendo tus gustos" for new users
    - _Requirements: 5.1, 5.2, 5.3, 5.6_
  
  - [ ] 6.4 Create LiveNowHighlight component
    - Display large thumbnail with "EN VIVO" badge
    - Show viewer count if > 5000
    - Display recommendation explanation
    - Add link to content playback
    - _Requirements: 3.2, 3.4, 3.5_
  
  - [ ] 6.5 Create LiveChannelsRow component
    - Implement horizontal scrollable row for 4-5 channels
    - Display channel logo, current program, time slot, and explanation
    - Order channels by relevance score
    - _Requirements: 3.3, 3.5, 9.2_
  
  - [ ] 6.6 Create ContinueWatching component
    - Display up to 3 incomplete content items
    - Show progress bar on thumbnail
    - Display remaining time in minutes
    - Order by most recent first
    - Hide section if no incomplete content
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_
  
  - [ ] 6.7 Create RecommendedContent component
    - Implement horizontal scrollable row for 5 items
    - Display thumbnail, title, and explanation for each item
    - Add section title and subtitle props
    - _Requirements: 2.6, 9.2_
  
  - [ ] 6.8 Create TrendingBar component
    - Display most trending content item
    - Show viewer count for content with > 5000 viewers
    - Update every 300 seconds via ISR
    - _Requirements: 6.1, 6.2, 6.3, 6.5_
  
  - [ ]* 6.9 Write unit tests for UI components
    - Test ContentCard with various props and states
    - Test HeroSection greeting logic and mood display
    - Test ProfileBar with new vs existing users
    - Test conditional rendering in ContinueWatching
    - _Requirements: 1.2, 4.6, 5.6_

- [ ] 7. Checkpoint - Verify component rendering
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement "Sorpréndeme" modal and mood selection
  - [ ] 8.1 Create SurpriseMeModal component
    - Implement modal with "¿Para qué estás hoy?" question
    - Display 13 mood options with emojis in grid layout
    - Implement 1-3 selection limit with state management
    - Disable unselected options when 3 are selected
    - Show "Máximo 3 opciones" message when limit reached
    - _Requirements: 15.2, 15.3, 15.4, 15.5_
  
  - [ ] 8.2 Implement mood selection logic and confirmation
    - Enable "Dejate sorprender" button only when at least 1 mood is selected
    - Pass selected moods array to parent component on confirmation
    - Close modal after confirmation
    - _Requirements: 15.6, 15.7_
  
  - [ ]* 8.3 Write unit tests for SurpriseMeModal
    - Test mood selection and deselection
    - Test 3-option limit enforcement
    - Test confirm button enable/disable logic
    - Test modal open/close behavior
    - _Requirements: 15.4, 15.5, 15.6_

- [ ] 9. Implement dynamic content reordering based on moods
  - [ ] 9.1 Create mood-based recommendation request handler
    - Modify /api/recommendations to accept moods parameter
    - Send selected mood tags to Kiro service
    - Parse mood-filtered response from Kiro
    - _Requirements: 15.7, 16.1, 16.2_
  
  - [ ] 9.2 Implement client-side reordering logic
    - Create reorderContentByMoods utility function
    - Apply reordering to Recommended_Content section
    - Apply reordering to Live_Channels_Row section
    - Update Live_Now_Highlight based on mood-filtered results
    - Update Trending_Bar with mood-filtered content
    - _Requirements: 16.3, 16.4, 16.5, 16.9_
  
  - [ ] 9.3 Implement mood session storage and clearing
    - Store selected moods in session state
    - Display active moods in HeroSection
    - Implement clear moods functionality to revert to default recommendations
    - _Requirements: 15.11, 15.12, 15.13, 16.10_
  
  - [ ] 9.4 Update recommendation explanations for mood-based content
    - Modify explanation text to reflect mood matching (e.g., "Porque elegiste 💥 Acción")
    - Handle cases where no exact mood match exists
    - _Requirements: 16.8, 16.9_
  
  - [ ]* 9.5 Write integration tests for mood-based reordering
    - Test mood selection flow end-to-end
    - Test content reordering with 1, 2, and 3 moods
    - Test clearing moods and reverting to default
    - Test fallback when no mood matches exist
    - _Requirements: 15.7, 16.3, 16.8, 16.10_

- [ ] 10. Checkpoint - Verify mood-based discovery feature
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Implement main home page with ISR caching
  - [ ] 11.1 Create app/page.tsx server component
    - Implement authentication check and redirect logic
    - Fetch user profile and watch history server-side
    - Request recommendations from Kiro via API route
    - Configure ISR with 300-600 second revalidation
    - _Requirements: 1.1, 1.4, 7.2, 7.3, 8.1, 8.2_
  
  - [ ] 11.2 Implement fallback content for new users
    - Detect new users (< 3 watch history entries)
    - Display welcome message in HeroSection
    - Show trending content as fallback recommendations
    - Display "Nuevo usuario" in ProfileBar
    - _Requirements: 1.6, 11.1, 11.2, 11.3, 11.5_
  
  - [ ] 11.3 Implement error handling and graceful degradation
    - Handle Kiro service unavailability with cached data
    - Handle database unavailability with error message
    - Log errors with context (user_id, timestamp, error_type)
    - Continue rendering sections even if individual sections fail
    - _Requirements: 12.1, 12.2, 12.3, 12.5_
  
  - [ ] 11.4 Optimize performance with image preloading
    - Preload thumbnails for first 3 ContentCard items in each section
    - Implement lazy loading for below-the-fold content
    - _Requirements: 7.4_
  
  - [ ]* 11.5 Write integration tests for home page
    - Test authenticated user flow
    - Test new user flow with fallback content
    - Test ISR caching behavior
    - Test error handling scenarios
    - _Requirements: 1.1, 1.6, 7.2, 12.1_

- [ ] 12. Implement responsive mobile-first design
  - [ ] 12.1 Configure Tailwind CSS for mobile-first breakpoints
    - Set up responsive breakpoints (mobile < 768px, tablet, desktop)
    - Define mobile-specific spacing and typography scales
    - _Requirements: 9.1, 9.4_
  
  - [ ] 12.2 Implement mobile layout for all sections
    - Apply single-column layout for screens < 768px
    - Enable horizontal scrolling for content rows
    - Set minimum card width to 110px on mobile
    - Ensure touch targets are at least 44px in height
    - _Requirements: 9.1, 9.2, 9.3, 9.5_
  
  - [ ]* 12.3 Test responsive behavior across devices
    - Test on mobile viewport (375px, 414px)
    - Test on tablet viewport (768px, 1024px)
    - Test on desktop viewport (1280px, 1920px)
    - Verify horizontal scrolling on mobile
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 13. Implement content metadata integration
  - [ ] 13.1 Create content metadata fetching utility
    - Implement fetchContentMetadata function using content_id
    - Retrieve metadata from CDN
    - Handle missing thumbnails with placeholder icons
    - _Requirements: 14.3, 14.4_
  
  - [ ] 13.2 Integrate metadata into components
    - Update ContentCard to fetch and display metadata
    - Update LiveNowHighlight to show channel and program info
    - Update LiveChannelsRow to display time slots
    - _Requirements: 14.1, 14.2, 14.5_

- [ ] 14. Implement accuracy score calculation
  - [ ] 14.1 Create accuracy score calculation utility
    - Calculate ratio of completed recommended content to total recommended content viewed
    - Update user_profile table with new accuracy score
    - _Requirements: 5.4, 5.5_
  
  - [ ] 14.2 Integrate accuracy tracking into watch history updates
    - Trigger accuracy recalculation when recommended content is completed
    - Update ProfileBar to reflect new accuracy score
    - _Requirements: 5.4, 10.5_
  
  - [ ]* 14.3 Write unit tests for accuracy calculation
    - Test accuracy calculation with various completion ratios
    - Test new user handling (< 10 interactions)
    - Test edge cases (0 recommendations, 100% completion)
    - _Requirements: 5.5, 5.6_

- [ ] 15. Final integration and wiring
  - [ ] 15.1 Wire all components together in home page
    - Import and compose all section components
    - Pass props and event handlers between components
    - Implement state management for mood selection
    - _Requirements: 1.4_
  
  - [ ] 15.2 Implement authentication integration
    - Integrate with Flow authentication service
    - Retrieve user ID from session
    - Redirect to login if not authenticated
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  
  - [ ] 15.3 Configure environment variables and deployment settings
    - Set up production environment variables for AWS Kiro
    - Configure PostgreSQL connection for production
    - Set up ISR revalidation intervals
    - _Requirements: 7.2, 13.2_
  
  - [ ]* 15.4 Write end-to-end tests for complete user flows
    - Test complete authenticated user journey
    - Test mood selection and content reordering flow
    - Test continue watching flow
    - Test error scenarios and fallbacks
    - _Requirements: 1.1, 15.7, 4.1, 12.1_

- [ ] 16. Final checkpoint - Ensure all tests pass and feature is complete
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- The implementation follows a bottom-up approach: database → API → UI → integration
- ISR caching is configured at the page level to ensure sub-2-second load times
- The "Sorpréndeme" feature is implemented as a separate phase after core functionality
- All components are built with TypeScript for type safety
- Mobile-first responsive design is applied throughout
