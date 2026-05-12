-- Migration: Create watch_history table
-- Description: Stores user watch history for continue watching and recommendations

CREATE TABLE IF NOT EXISTS watch_history (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  content_id VARCHAR(255) NOT NULL,
  content_type VARCHAR(50) NOT NULL, -- 'movie', 'series', 'live', 'documentary'
  progress_percentage DECIMAL(5,2) NOT NULL CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  remaining_minutes INTEGER NOT NULL CHECK (remaining_minutes >= 0),
  last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  was_recommended BOOLEAN DEFAULT FALSE,
  was_completed BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES user_profile(user_id) ON DELETE CASCADE
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_watch_history_user_id ON watch_history(user_id);
CREATE INDEX IF NOT EXISTS idx_watch_history_last_watched ON watch_history(user_id, last_watched_at DESC);
CREATE INDEX IF NOT EXISTS idx_watch_history_incomplete ON watch_history(user_id, was_completed) 
  WHERE was_completed = FALSE;

-- Create index for content_id lookups
CREATE INDEX IF NOT EXISTS idx_watch_history_content ON watch_history(user_id, content_id);

-- Add comments for documentation
COMMENT ON TABLE watch_history IS 'Stores user watch history and progress for content';
COMMENT ON COLUMN watch_history.content_type IS 'Type of content: movie, series, live, documentary';
COMMENT ON COLUMN watch_history.progress_percentage IS 'Percentage of content watched (0-100)';
COMMENT ON COLUMN watch_history.remaining_minutes IS 'Minutes remaining to complete content';
COMMENT ON COLUMN watch_history.was_recommended IS 'Whether this content was recommended by Kiro';
COMMENT ON COLUMN watch_history.was_completed IS 'Whether user completed watching this content';
