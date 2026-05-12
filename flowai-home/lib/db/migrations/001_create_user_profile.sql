-- Migration: Create user_profile table
-- Description: Stores user profile information including favorite genres and accuracy score

CREATE TABLE IF NOT EXISTS user_profile (
  user_id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  favorite_genres TEXT[], -- Array of genre strings
  accuracy_score DECIMAL(5,2), -- Percentage (0-100)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_profile_user_id ON user_profile(user_id);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_profile_updated_at BEFORE UPDATE
    ON user_profile FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE user_profile IS 'Stores user profile data for personalized recommendations';
COMMENT ON COLUMN user_profile.user_id IS 'Unique identifier from Flow authentication service';
COMMENT ON COLUMN user_profile.favorite_genres IS 'Array of user favorite content genres';
COMMENT ON COLUMN user_profile.accuracy_score IS 'Recommendation accuracy percentage (0-100)';
