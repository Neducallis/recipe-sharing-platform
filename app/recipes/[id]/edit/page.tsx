import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { RecipeImage } from '@/components/recipe-image';
import { updateRecipe } from '@/lib/supabase/recipe-actions';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/auth-helpers';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRecipePage({ params }: PageProps) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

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

  // Verify ownership
  if (recipe.user_id !== user.id) {
    redirect(`/recipes/${id}`);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href={`/recipes/${id}`}
            className="text-orange-600 hover:text-orange-700 transition-colors inline-flex items-center gap-2"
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
            Back to Recipe
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-4">Edit Recipe</h1>
        </div>

        <form action={updateRecipe} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
          <input type="hidden" name="recipe_id" value={recipe.id} />

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Recipe Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              defaultValue={recipe.title}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              placeholder="e.g., Classic Chocolate Chip Cookies"
            />
          </div>

          {/* Featured Image */}
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
              Featured Image
            </label>
            {recipe.image_url && (
              <div className="mb-3">
                <p className="text-sm text-gray-600 mb-2">Current image:</p>
                <RecipeImage
                  src={recipe.image_url}
                  alt={recipe.title}
                  width={448}
                  height={192}
                  className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-200"
                />
              </div>
            )}
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
            />
            <p className="mt-1 text-sm text-gray-600">
              {recipe.image_url ? 'Upload a new image to replace the current one' : 'Upload a featured image for your recipe'}
            </p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={recipe.description || ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              placeholder="A brief description of your recipe..."
            />
          </div>

          {/* Ingredients */}
          <div>
            <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-2">
              Ingredients <span className="text-red-500">*</span>
            </label>
            <textarea
              id="ingredients"
              name="ingredients"
              required
              rows={6}
              defaultValue={recipe.ingredients}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none font-mono text-sm text-gray-900"
              placeholder="2 cups flour&#10;1 cup sugar&#10;1/2 cup butter&#10;..."
            />
            <p className="mt-1 text-sm text-gray-600">
              List each ingredient on a new line
            </p>
          </div>

          {/* Instructions */}
          <div>
            <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-2">
              Instructions <span className="text-red-500">*</span>
            </label>
            <textarea
              id="instructions"
              name="instructions"
              required
              rows={8}
              defaultValue={recipe.instructions}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              placeholder="Step 1: Preheat oven to 350°F&#10;Step 2: Mix dry ingredients...&#10;..."
            />
            <p className="mt-1 text-sm text-gray-600">
              Write detailed step-by-step instructions
            </p>
          </div>

          {/* Cooking Time, Difficulty, Category Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Cooking Time */}
            <div>
              <label htmlFor="cooking_time" className="block text-sm font-medium text-gray-700 mb-2">
                Cooking Time (minutes)
              </label>
              <input
                type="number"
                id="cooking_time"
                name="cooking_time"
                min="1"
                defaultValue={recipe.cooking_time || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
                placeholder="30"
              />
            </div>

            {/* Difficulty */}
            <div>
              <label htmlFor="difficulties" className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                id="difficulties"
                name="difficulties"
                defaultValue={recipe.difficulties || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              >
                <option value="">Select difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <input
                type="text"
                id="category"
                name="category"
                defaultValue={recipe.category || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
                placeholder="e.g., Dessert, Main Course"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
            <Link
              href={`/recipes/${id}`}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              Update Recipe
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}

