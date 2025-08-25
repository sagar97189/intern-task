-- Create the urls table for storing shortened URLs
CREATE TABLE IF NOT EXISTS urls (
  id SERIAL PRIMARY KEY,
  original_url TEXT NOT NULL,
  short_code VARCHAR(10) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  click_count INTEGER DEFAULT 0,
  user_id TEXT REFERENCES users_sync(id) ON DELETE SET NULL
);

-- Create index on short_code for fast lookups
CREATE INDEX IF NOT EXISTS idx_urls_short_code ON urls(short_code);

-- Create index on user_id for user-specific queries
CREATE INDEX IF NOT EXISTS idx_urls_user_id ON urls(user_id);
