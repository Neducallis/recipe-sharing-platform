export interface Recipe {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  ingredients: string;
  instructions: string;
  image_url?: string | null;
  cooking_time?: number | null;
  difficulties?: string | null;
  category?: string | null;
  created_at?: string;
}

export interface RecipeWithMeta extends Recipe {
  profile: { id: string; user_name: string; full_name: string | null } | null;
  isFavorited?: boolean;
  isLiked?: boolean;
  likeCount?: number;
  commentCount?: number;
}
