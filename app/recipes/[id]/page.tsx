import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { RecipeImage } from '@/components/recipe-image';
import { SharePrintButtons } from '@/components/share-print-buttons';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/auth-helpers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { deleteRecipe } from '@/lib/supabase/recipe-actions';
import { FavoriteButton } from '@/components/favorite-button';
import { LikeButton } from '@/components/like-button';
import { RecipeComments } from '@/components/recipe-comments';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RecipeDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  const supabase = await createClient();

  // Fetch recipe
  const { data: recipe, error: recipeError } = await supabase
    .from('recipes')
    .select('*')
    .eq('id', id)
    .single();

  if (recipeError || !recipe) {
    notFound();
  }

  // Fetch author profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_name, full_name')
    .eq('id', recipe.user_id)
    .single();

  // Check if current user has favorited and liked this recipe
  let isFavorited = false;
  let isLiked = false;
  let likeCount = 0;
  if (user) {
    const { data: fav } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('recipe_id', id)
      .maybeSingle();
    isFavorited = !!fav;
    const { data: liked } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', user.id)
      .eq('recipe_id', id)
      .maybeSingle();
    isLiked = !!liked;
  }
  const { count } = await supabase
    .from('likes')
    .select('id', { count: 'exact', head: true })
    .eq('recipe_id', id);
  likeCount = count ?? 0;

  // Fetch comments with author profiles
  const { data: commentsData } = await supabase
    .from('comments')
    .select('*')
    .eq('recipe_id', id)
    .order('created_at', { ascending: true });

  let commentsWithProfiles: { id: string; recipe_id: string; user_id: string; content: string; parent_id: string | null; created_at: string; profile: { user_name: string; full_name: string | null } | null }[] = [];
  if (commentsData && commentsData.length > 0) {
    const userIds = [...new Set(commentsData.map((c) => c.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, user_name, full_name')
      .in('id', userIds);
    commentsWithProfiles = commentsData.map((c) => ({
      ...c,
      profile: profiles?.find((p) => p.id === c.user_id) || null,
    }));
  }

  const isOwner = user?.id === recipe.user_id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back Button */}
        <Link
          href={user ? "/dashboard" : "/recipes"}
          className="text-orange-600 hover:text-orange-700 transition-colors inline-flex items-center gap-2 mb-6"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {user ? "Back to Dashboard" : "Back to Recipes"}
        </Link>

        {/* Recipe Image */}
        {recipe.image_url && (
          <div className="mb-6 relative w-full h-96 rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <RecipeImage
              src={recipe.image_url}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 896px"
              priority
            />
          </div>
        )}

        {/* Recipe Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold text-gray-900">{recipe.title}</h1>
                <LikeButton recipeId={recipe.id} isLiked={isLiked} likeCount={likeCount} variant="detail" />
                {user && (
                  <FavoriteButton recipeId={recipe.id} isFavorited={isFavorited} variant="detail" />
                )}
              </div>
              {recipe.description && (
                <p className="text-lg text-gray-600 mb-4">{recipe.description}</p>
              )}
            </div>
            <div className="flex items-center gap-4 ml-4">
              <SharePrintButtons recipeId={recipe.id} title={recipe.title} />
              {isOwner && (
              <div className="flex gap-2">
                <Link
                  href={`/recipes/${recipe.id}/edit`}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm text-gray-700"
                >
                  Edit
                </Link>
                <form action={deleteRecipe}>
                  <input type="hidden" name="recipe_id" value={recipe.id} />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                  >
                  Delete
                </button>
                </form>
              </div>
              )}
            </div>
          </div>

          {/* Recipe Meta */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 border-t border-gray-200 pt-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span>
                by{' '}
                {profile?.user_name ? (
                  <Link
                    href={`/profile/${profile.user_name}`}
                    className="hover:text-orange-600 transition-colors"
                  >
                    @{profile.user_name}
                  </Link>
                ) : (
                  <span>@Unknown</span>
                )}
              </span>
            </div>
            {recipe.cooking_time && (
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{recipe.cooking_time} minutes</span>
              </div>
            )}
            {recipe.difficulties && (
              <div className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium">
                {recipe.difficulties}
              </div>
            )}
            {recipe.category && (
              <div className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                {recipe.category}
              </div>
            )}
          </div>
        </div>

        {/* Ingredients Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ingredients</h2>
          <div className="prose max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-200">
              {recipe.ingredients}
            </pre>
          </div>
        </div>

        {/* Instructions Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Instructions</h2>
          <div className="prose max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-200">
              {recipe.instructions}
            </pre>
          </div>
        </div>

        {/* Comments Section */}
        <RecipeComments
          recipeId={recipe.id}
          comments={commentsWithProfiles}
          currentUserId={user?.id ?? null}
        />
      </main>

      <Footer />
    </div>
  );
}

