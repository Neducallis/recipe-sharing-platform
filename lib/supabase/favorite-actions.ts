'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';

export async function addFavorite(recipeId: string) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from('favorites')
    .insert({ user_id: user.id, recipe_id: recipeId });

  if (error) {
    // Ignore duplicate key - already favorited
    if (error.code !== '23505') {
      return { error: error.message };
    }
  }

  revalidatePath('/recipes');
  revalidatePath('/dashboard');
  revalidatePath('/favorites');
  revalidatePath(`/recipes/${recipeId}`);
  return { error: null };
}

export async function removeFavorite(recipeId: string) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  await supabase
    .from('favorites')
    .delete()
    .eq('user_id', user.id)
    .eq('recipe_id', recipeId);

  revalidatePath('/recipes');
  revalidatePath('/dashboard');
  revalidatePath('/favorites');
  revalidatePath(`/recipes/${recipeId}`);
  return { error: null };
}

export async function toggleFavorite(formData: FormData) {
  const recipeId = formData.get('recipe_id') as string;

  if (!recipeId) return { error: 'Invalid recipe' };

  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('recipe_id', recipeId)
    .maybeSingle();

  if (existing) {
    await removeFavorite(recipeId);
  } else {
    await addFavorite(recipeId);
  }

  return { error: null };
}
