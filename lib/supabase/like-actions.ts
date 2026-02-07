'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';
import { createNotification } from './notification-actions';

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

export async function addLike(recipeId: string): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from('likes')
    .insert({ user_id: user.id, recipe_id: recipeId });

  if (error) {
    if (error.code !== '23505') {
      redirect(`/recipes/${recipeId}?error=${encodeURIComponent(error.message)}`);
    }
  }

  // Create notification (only on new like, not duplicate)
  if (!error) {
    const { data: recipe } = await supabase
      .from('recipes')
      .select('user_id')
      .eq('id', recipeId)
      .single();

    if (recipe && recipe.user_id !== user.id) {
      const { data: actorProfile } = await supabase
        .from('profiles')
        .select('user_name')
        .eq('id', user.id)
        .single();

      await createNotification({
        userId: recipe.user_id,
        type: 'like',
        actorId: user.id,
        recipeId,
        message: `${actorProfile?.user_name || 'Someone'} liked your recipe`,
      });
    }

    const path = await getReturnPath();
    const sep = path.includes('?') ? '&' : '?';
    redirect(path + sep + 'success=' + encodeURIComponent('Liked!'));
  }

  revalidatePath('/recipes');
  revalidatePath('/dashboard');
  revalidatePath('/favorites');
  revalidatePath(`/recipes/${recipeId}`);
}

export async function removeLike(recipeId: string): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  await supabase
    .from('likes')
    .delete()
    .eq('user_id', user.id)
    .eq('recipe_id', recipeId);

  const path = await getReturnPath();
  const sep = path.includes('?') ? '&' : '?';
  redirect(path + sep + 'success=' + encodeURIComponent('Removed like'));
}

export async function toggleLike(formData: FormData): Promise<void> {
  const recipeId = formData.get('recipe_id') as string;

  if (!recipeId) return;

  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', user.id)
    .eq('recipe_id', recipeId)
    .maybeSingle();

  if (existing) {
    await removeLike(recipeId);
  } else {
    await addLike(recipeId);
  }
}
