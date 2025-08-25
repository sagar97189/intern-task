-- Create the urls table for storing shortened URLs (Version 2)
-- This script creates the necessary table for the URL shortener application

-- Drop table if it exists (for clean setup)
DROP TABLE IF EXISTS urls;

-- Create the urls table
CREATE TABLE urls (
  id SERIAL PRIMARY KEY,
  original_url TEXT NOT NULL,
  short_code VARCHAR(10) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  click_count INTEGER DEFAULT 0,
  user_id TEXT
);

-- Create index on short_code for fast lookups
CREATE INDEX idx_urls_short_code ON urls(short_code);

-- Create index on user_id for user-specific queries  
CREATE INDEX idx_urls_user_id ON urls(user_id);

-- Insert a test record to verify table creation
INSERT INTO urls (original_url, short_code) VALUES ('https://example.com', 'test123');

-- Verify table was created successfully
SELECT 'Table created successfully' as status, COUNT(*) as record_count FROM urls;
