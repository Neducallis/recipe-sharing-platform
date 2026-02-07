import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RecipeImage } from "@/components/recipe-image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/auth-helpers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const user = await getCurrentUser();

  // Redirect to dashboard if already logged in
  if (user) {
    redirect('/dashboard');
  }

  const supabase = await createClient();
  const { data: featuredRecipes } = await supabase
    .from('recipes')
    .select('id, title, description, cooking_time, category, image_url, user_id')
    .order('created_at', { ascending: false })
    .limit(6);

  type RecipeWithProfile = {
    id: string;
    title: string;
    description: string | null;
    cooking_time: number | null;
    category: string | null;
    image_url: string | null;
    user_id: string;
    profile: { user_name: string } | null;
  };
  let recipesWithProfiles: RecipeWithProfile[] = [];
  if (featuredRecipes && featuredRecipes.length > 0) {
    const userIds = [...new Set(featuredRecipes.map((r) => r.user_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, user_name')
      .in('id', userIds);
    recipesWithProfiles = featuredRecipes.map((r) => ({
      ...r,
      profile: profiles?.find((p) => p.id === r.user_id) || null,
    }));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <section className="bg-white border-b border-gray-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Discover Amazing Recipes
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Share your culinary creations and explore recipes from home cooks around the world
            </p>
            <div className="flex flex-col gap-4 justify-center items-center">
              <Link
                href="/signup"
                className="bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium text-lg"
              >
                Start Sharing
              </Link>
              <Link
                href="/login"
                className="text-gray-700 hover:text-orange-600 transition-colors font-medium"
              >
                Already have an account? Sign in
              </Link>
              <Link
                href="/recipes"
                className="text-orange-600 hover:text-orange-700 transition-colors font-medium text-sm"
              >
                Or browse recipes without signing up →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Recipes */}
      {recipesWithProfiles.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Latest Recipes</h2>
              <Link
                href="/recipes"
                className="text-orange-600 hover:text-orange-700 font-medium"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipesWithProfiles.map((recipe) => (
                <Link
                  key={recipe.id}
                  href={`/recipes/${recipe.id}`}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="relative h-40 bg-gradient-to-br from-orange-100 to-orange-200">
                    {recipe.image_url ? (
                      <RecipeImage src={recipe.image_url} alt={recipe.title} fill className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-12 h-12 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{recipe.title}</h3>
                    {recipe.description && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{recipe.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      {recipe.cooking_time && <span>{recipe.cooking_time} min</span>}
                      {recipe.category && <span className="px-2 py-0.5 bg-gray-100 rounded">{recipe.category}</span>}
                      {recipe.profile?.user_name && <span>by @{recipe.profile.user_name}</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
