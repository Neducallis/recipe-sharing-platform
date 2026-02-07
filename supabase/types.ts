/**
 * Database types for Recipe Sharing Platform
 * These types match the Supabase database schema
 */

export interface Profile {
  id: string;
  user_name: string;
  full_name: string | null;
  email: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Recipe {
  id: string;
  created_at: string;
  title: string;
  description: string | null;
  ingredients: string;
  instructions: string;
  cooking_time: number | null;
  difficulties: string | null;
  category: string | null;
  user_id: string;
  image_url: string | null;
}

// Extended types for queries with joins
export interface RecipeWithAuthor extends Recipe {
  profile: Profile | null;
}

export interface Favorite {
  id: string;
  user_id: string;
  recipe_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  recipe_id: string;
  user_id: string;
  content: string;
  parent_id: string | null;
  created_at: string;
}

export interface CommentWithAuthor extends Comment {
  profile: Profile | null;
  replies?: CommentWithAuthor[];
}
