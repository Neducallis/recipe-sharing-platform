import { toggleFavorite } from '@/lib/supabase/favorite-actions';

interface FavoriteButtonProps {
  recipeId: string;
  isFavorited: boolean;
  variant?: 'card' | 'detail';
}

export function FavoriteButton({ recipeId, isFavorited, variant = 'card' }: FavoriteButtonProps) {
  const size = variant === 'detail' ? 'w-6 h-6' : 'w-5 h-5';
  const buttonSize = variant === 'detail' ? 'p-2' : 'p-1.5';

  return (
    <form action={toggleFavorite} className="inline-block">
      <input type="hidden" name="recipe_id" value={recipeId} />
      <button
        type="submit"
        className={`${buttonSize} rounded-full hover:bg-orange-50 transition-colors ${isFavorited ? 'text-orange-500 hover:text-orange-600' : 'text-gray-500 hover:text-orange-600'}`}
        aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
      >
        {isFavorited ? (
          <svg className={size} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
          </svg>
        ) : (
          <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        )}
      </button>
    </form>
  );
}
