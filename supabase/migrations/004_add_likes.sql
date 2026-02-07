-- Likes table: users can like recipes (public appreciation count)
-- Distinct from favorites: likes = public count, favorites = private saved list
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  UNIQUE(user_id, recipe_id)
);

CREATE INDEX likes_user_id_idx ON likes(user_id);
CREATE INDEX likes_recipe_id_idx ON likes(recipe_id);

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Anyone can read likes (to show count)
CREATE POLICY "Likes are viewable by everyone"
  ON likes FOR SELECT
  USING (true);

-- Authenticated users can add their own likes
CREATE POLICY "Users can add likes"
  ON likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can remove their own likes
CREATE POLICY "Users can remove their own likes"
  ON likes FOR DELETE
  USING (auth.uid() = user_id);
