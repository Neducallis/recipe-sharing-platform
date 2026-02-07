import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { RecipeImage } from '@/components/recipe-image';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/auth-helpers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { FavoriteButton } from '@/components/favorite-button';
import { LikeButton } from '@/components/like-button';
import { DashboardFilters } from '@/components/dashboard-filters';
import type { RecipeWithMeta } from '@/lib/types';

const RECIPES_PER_PAGE = 12;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; difficulty?: string; max_time?: string; page?: string; feed?: string; sort?: string }>;
}) {
  const user = await getCurrentUser();

  // Redirect to home if not authenticated
  if (!user) {
    redirect('/');
  }

  const params = await searchParams;
  const query = params.q?.trim() || '';
  const category = params.category || '';
  const difficulty = params.difficulty || '';
  const maxTime = params.max_time ? parseInt(params.max_time, 10) : null;
  const feed = params.feed === 'following' ? 'following' : 'all';
  const sort = params.sort || 'newest';
  const page = Math.max(1, parseInt(params.page || '1', 10));
  const from = (page - 1) * RECIPES_PER_PAGE;
  const to = from + RECIPES_PER_PAGE - 1;

  const supabase = await createClient();

  // If following feed, get user IDs the current user follows
  let followingIds: string[] = [];
  let suggestedProfiles: { id: string; user_name: string; full_name: string | null }[] = [];
  if (feed === 'following') {
    const { data: follows } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', user.id);
    followingIds = follows?.map((f) => f.following_id) ?? [];

    // When following list is empty, fetch suggested users to follow (users with recipes, excluding self)
    if (followingIds.length === 0) {
      const { data: recipeAuthors } = await supabase
        .from('recipes')
        .select('user_id')
        .neq('user_id', user.id);
      const authorIds = [...new Set(recipeAuthors?.map((r) => r.user_id) ?? [])];
      if (authorIds.length > 0) {
        const { data: profs } = await supabase
          .from('profiles')
          .select('id, user_name, full_name')
          .in('id', authorIds.slice(0, 6));
        suggestedProfiles = profs ?? [];
      }
    }
  }

  // Build query with search and filters
  let recipesQuery = supabase
    .from('recipes')
    .select('*', { count: 'exact' });

  if (sort === 'oldest') {
    recipesQuery = recipesQuery.order('created_at', { ascending: true });
  } else if (sort === 'quickest') {
    recipesQuery = recipesQuery.order('cooking_time', { ascending: true });
  } else if (sort === 'longest') {
    recipesQuery = recipesQuery.order('cooking_time', { ascending: false });
  } else {
    recipesQuery = recipesQuery.order('created_at', { ascending: false });
  }

  if (feed === 'following') {
    recipesQuery = followingIds.length > 0
      ? recipesQuery.in('user_id', followingIds)
      : recipesQuery.eq('user_id', '00000000-0000-0000-0000-000000000000'); // No follows = empty result
  }

  if (query) {
    recipesQuery = recipesQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%,ingredients.ilike.%${query}%,category.ilike.%${query}%`);
  }
  if (category) {
    recipesQuery = recipesQuery.ilike('category', `%${category}%`);
  }
  if (difficulty) {
    recipesQuery = recipesQuery.eq('difficulties', difficulty);
  }
  if (maxTime && !isNaN(maxTime)) {
    recipesQuery = recipesQuery.lte('cooking_time', maxTime);
  }

  const { data: recipes, error, count } = await recipesQuery.range(from, to);

  // Fetch user's favorite recipe IDs
  const { data: favorites } = await supabase
    .from('favorites')
    .select('recipe_id')
    .eq('user_id', user.id);
  const favoriteIds = new Set(favorites?.map((f) => f.recipe_id) ?? []);

  // Fetch likes and comment counts per recipe
  const recipeIds = recipes?.map((r) => r.id) ?? [];
  const likeCounts: Record<string, number> = {};
  const commentCounts: Record<string, number> = {};
  const likedIds = new Set<string>();
  if (recipeIds.length > 0) {
    const { data: allLikes } = await supabase
      .from('likes')
      .select('recipe_id')
      .in('recipe_id', recipeIds);
    allLikes?.forEach((l) => {
      likeCounts[l.recipe_id] = (likeCounts[l.recipe_id] ?? 0) + 1;
    });
    const { data: userLikes } = await supabase
      .from('likes')
      .select('recipe_id')
      .eq('user_id', user.id)
      .in('recipe_id', recipeIds);
    userLikes?.forEach((l) => likedIds.add(l.recipe_id));
    const { data: allComments } = await supabase
      .from('comments')
      .select('recipe_id')
      .in('recipe_id', recipeIds);
    allComments?.forEach((c) => {
      commentCounts[c.recipe_id] = (commentCounts[c.recipe_id] ?? 0) + 1;
    });
  }

  // Fetch profiles for all recipe authors
  let recipesWithProfiles: RecipeWithMeta[] = [];
  if (recipes && recipes.length > 0) {
    const userIds = [...new Set(recipes.map((r) => r.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, user_name, full_name')
      .in('id', userIds);

    recipesWithProfiles = recipes.map((recipe) => ({
      ...recipe,
      profile: profiles?.find((p) => p.id === recipe.user_id) || null,
      isFavorited: favoriteIds.has(recipe.id),
      isLiked: likedIds.has(recipe.id),
      likeCount: likeCounts[recipe.id] ?? 0,
      commentCount: commentCounts[recipe.id] ?? 0,
    }));
  }

  if (error) {
    console.error('Error fetching recipes:', error);
  }

  const totalPages = count ? Math.ceil(count / RECIPES_PER_PAGE) : 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <Link
            href="/create"
            className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Create Recipe
          </Link>
        </div>

        <div className="flex gap-2 mb-6">
          <Link
            href={`/dashboard?${              new URLSearchParams(
              Object.entries({ q: query, category, difficulty, max_time: params.max_time ?? '', feed: 'all', sort, page: '1' })
                .filter(([, v]) => v)
                .map(([k, v]) => [k, String(v)])
            ).toString()}`}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${feed === 'all' ? 'bg-orange-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
          >
            All Recipes
          </Link>
          <Link
            href={`/dashboard?${              new URLSearchParams(
              Object.entries({ q: query, category, difficulty, max_time: params.max_time ?? '', feed: 'following', sort, page: '1' })
                .filter(([, v]) => v)
                .map(([k, v]) => [k, String(v)])
            ).toString()}`}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${feed === 'following' ? 'bg-orange-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
          >
            Following
          </Link>
        </div>

        <DashboardFilters
          query={query}
          category={category}
          difficulty={difficulty}
          maxTime={params.max_time ?? ''}
          sort={sort}
          feed={feed}
        />

        {recipesWithProfiles && recipesWithProfiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipesWithProfiles.map((recipe: RecipeWithMeta) => {
              const isMyRecipe = recipe.user_id === user.id;
              return (
              <div
                key={recipe.id}
                className={`bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow relative ${
                  isMyRecipe 
                    ? 'border-2 border-orange-500' 
                    : 'border border-gray-200'
                }`}
              >
                <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
                  <FavoriteButton recipeId={recipe.id} isFavorited={recipe.isFavorited ?? false} variant="card" />
                  {isMyRecipe && (
                    <span className="bg-orange-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                      My Recipe
                    </span>
                  )}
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
                        <svg
                          className="w-16 h-16 text-orange-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-1">
                      {recipe.title}
                    </h3>
                    {recipe.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {recipe.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center gap-4">
                        {recipe.cooking_time && (
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {recipe.cooking_time} min
                          </span>
                        )}
                        {recipe.category && (
                          <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                            {recipe.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>

                <div className="px-5 pb-5 flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    by{' '}
                    {recipe.profile?.user_name ? (
                      <Link
                        href={`/profile/${recipe.profile.user_name}`}
                        className="hover:text-orange-600 transition-colors"
                      >
                        @{recipe.profile.user_name}
                      </Link>
                    ) : (
                      <span>@Unknown</span>
                    )}
                    {(recipe.commentCount ?? 0) > 0 && (
                      <>
                        <span className="mx-1">·</span>
                        <Link
                          href={`/recipes/${recipe.id}#comments`}
                          className="hover:text-orange-600 transition-colors"
                        >
                          {(recipe.commentCount ?? 0)} {(recipe.commentCount ?? 0) === 1 ? 'comment' : 'comments'}
                        </Link>
                      </>
                    )}
                  </div>
                  <LikeButton recipeId={recipe.id} isLiked={recipe.isLiked ?? false} likeCount={recipe.likeCount ?? 0} variant="card" />
                </div>
              </div>
              );
            })}
          </div>
        ) : null}

        {recipesWithProfiles && recipesWithProfiles.length > 0 && totalPages > 1 ? (
          <nav className="mt-8 flex justify-center gap-2">
            {page > 1 && (
              <Link
                href={`/dashboard?${new URLSearchParams(
                  Object.entries({ q: query, category, difficulty, max_time: params.max_time ?? '', feed, sort, page: String(page - 1) })
                    .filter(([, v]) => v)
                    .map(([k, v]) => [k, String(v)])
                ).toString()}`}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
              >
                Previous
              </Link>
            )}
            <span className="px-4 py-2 text-gray-600">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/dashboard?${new URLSearchParams(
                  Object.entries({ q: query, category, difficulty, max_time: params.max_time ?? '', feed, sort, page: String(page + 1) })
                    .filter(([, v]) => v)
                    .map(([k, v]) => [k, String(v)])
                ).toString()}`}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
              >
                Next
              </Link>
            )}
          </nav>
        ) : null}

        {(!recipesWithProfiles || recipesWithProfiles.length === 0) ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            {feed === 'following' && followingIds.length === 0 ? (
              <>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No one to follow yet</h3>
                <p className="text-gray-600 mb-6">Discover cooks and follow them to see their recipes here.</p>
                {suggestedProfiles.length > 0 ? (
                  <div className="flex flex-wrap justify-center gap-4 mb-6">
                    {suggestedProfiles.map((p) => (
                      <Link
                        key={p.id}
                        href={`/profile/${p.user_name}`}
                        className="flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50/50 transition-colors min-w-[120px]"
                      >
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold">
                          {(p.user_name || p.full_name || '?')[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900 truncate max-w-[100px]">@{p.user_name}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
                <Link
                  href="/recipes"
                  className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Browse Recipes
                </Link>
              </>
            ) : (
              <>
                <p className="text-gray-600 text-lg">No recipes found. Be the first to share a recipe!</p>
                <Link
                  href="/create"
                  className="inline-block mt-4 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Create Recipe
                </Link>
              </>
            )}
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

