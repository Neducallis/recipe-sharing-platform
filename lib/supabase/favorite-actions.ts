'use server';

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';

async function getReturnPath(): Promise<string> {
  const h = await headers();
  const referer = h.get('referer') || h.get('x-url') || '';
  try {
    const u = new URL(referer);
    return u.pathname + u.search + u.hash;
  } catch {
    return '/dashboard';
  }
}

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
      redirect(`/recipes/${recipeId}?error=${encodeURIComponent(error.message)}`);
    }
  }

  const path = await getReturnPath();
  const sep = path.includes('?') ? '&' : '?';
  redirect(path + sep + 'success=' + encodeURIComponent('Added to favorites!'));
}

export async function removeFavorite(recipeId: string): Promise<void> {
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

  const path = await getReturnPath();
  const sep = path.includes('?') ? '&' : '?';
  redirect(path + sep + 'success=' + encodeURIComponent('Removed from favorites'));
}

export async function toggleFavorite(formData: FormData): Promise<void> {
  const recipeId = formData.get('recipe_id') as string;

  if (!recipeId) return;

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
}
