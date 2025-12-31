-- Add image_url column to recipes table
ALTER TABLE recipes
ADD COLUMN image_url TEXT;

-- Make image_url required (NOT NULL constraint)
-- Note: We'll add the NOT NULL constraint after migrating existing data
-- For now, we'll enforce it at the application level

