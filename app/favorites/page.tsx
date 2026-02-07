import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { RecipeImage } from '@/components/recipe-image';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/auth-helpers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { FavoriteButton } from '@/components/favorite-button';
import { LikeButton } from '@/components/like-button';
import type { RecipeWithMeta } from '@/lib/types';

export default async function FavoritesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  const { data: favorites } = await supabase
    .from('favorites')
    .select('recipe_id')
    .eq('user_id', user.id);

  const recipeIds = favorites?.map((f) => f.recipe_id) ?? [];

  let recipesWithProfiles: RecipeWithMeta[] = [];

  if (recipeIds.length > 0) {
    const { data: recipes } = await supabase
      .from('recipes')
      .select('*')
      .in('id', recipeIds)
      .order('created_at', { ascending: false });

    if (recipes && recipes.length > 0) {
      const userIds = [...new Set(recipes.map((r) => r.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, user_name, full_name')
        .in('id', userIds);

      const { data: allLikes } = await supabase
        .from('likes')
        .select('recipe_id')
        .in('recipe_id', recipeIds);
      const likeCounts: Record<string, number> = {};
      const commentCounts: Record<string, number> = {};
      allLikes?.forEach((l) => {
        likeCounts[l.recipe_id] = (likeCounts[l.recipe_id] ?? 0) + 1;
      });
      const { data: allComments } = await supabase
        .from('comments')
        .select('recipe_id')
        .in('recipe_id', recipeIds);
      allComments?.forEach((c) => {
        commentCounts[c.recipe_id] = (commentCounts[c.recipe_id] ?? 0) + 1;
      });
      const { data: userLikes } = await supabase
        .from('likes')
        .select('recipe_id')
        .eq('user_id', user.id)
        .in('recipe_id', recipeIds);
      const likedIds = new Set(userLikes?.map((l) => l.recipe_id) ?? []);

      recipesWithProfiles = recipes.map((recipe) => ({
        ...recipe,
        profile: profiles?.find((p) => p.id === recipe.user_id) || null,
        isLiked: likedIds.has(recipe.id),
        likeCount: likeCounts[recipe.id] ?? 0,
        commentCount: commentCounts[recipe.id] ?? 0,
      }));
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-orange-600 hover:text-orange-700 transition-colors inline-flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-4">My Favorites</h1>
          <p className="text-gray-600 mt-1">
            Recipes you&apos;ve saved for later
          </p>
        </div>

        {recipesWithProfiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipesWithProfiles.map((recipe) => (
              <div
                key={recipe.id}
                className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow relative border border-gray-200"
              >
                <div className="absolute top-2 right-2 z-10 flex gap-1">
                  <FavoriteButton recipeId={recipe.id} isFavorited={true} variant="card" />
                </div>
                <Link href={`/recipes/${recipe.id}`} className="block">
                  <div className="relative h-48 bg-gradient-to-br from-orange-100 to-orange-200">
                    {recipe.image_url ? (
                      <RecipeImage
                        src={recipe.image_url}
                        alt={recipe.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-16 h-16 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-1">{recipe.title}</h3>
                    {recipe.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{recipe.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {recipe.cooking_time && (
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {recipe.cooking_time} min
                        </span>
                      )}
                      {recipe.category && (
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs">{recipe.category}</span>
                      )}
                    </div>
                  </div>
                </Link>
                <div className="px-5 pb-5 flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    by{' '}
                    {recipe.profile?.user_name ? (
                      <Link href={`/profile/${recipe.profile.user_name}`} className="hover:text-orange-600 transition-colors">
                        @{recipe.profile.user_name}
                      </Link>
                    ) : (
                      <span>@Unknown</span>
                    )}
                    {(recipe.commentCount ?? 0) > 0 && (
                      <>
                        <span className="mx-1">·</span>
                        <Link href={`/recipes/${recipe.id}#comments`} className="hover:text-orange-600 transition-colors">
                          {(recipe.commentCount ?? 0)} {(recipe.commentCount ?? 0) === 1 ? 'comment' : 'comments'}
                        </Link>
                      </>
                    )}
                  </div>
                  <LikeButton recipeId={recipe.id} isLiked={recipe.isLiked ?? false} likeCount={recipe.likeCount ?? 0} variant="card" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
            <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Browse recipes and tap the heart icon to save your favorites here.
            </p>
            <Link
              href="/dashboard"
              className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
            >
              Browse Recipes
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
