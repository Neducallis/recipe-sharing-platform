'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';
import { createNotification } from './notification-actions';

export async function createComment(formData: FormData): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const recipeId = formData.get('recipe_id') as string;
  const rawContent = (formData.get('content') as string)?.trim() ?? '';
  const content = rawContent.replace(/<[^>]*>/g, '').trim();
  const parentId = (formData.get('parent_id') as string) || null;

  if (!recipeId || !content || content.length < 1) {
    redirect(`/recipes/${recipeId}?error=${encodeURIComponent('Comment cannot be empty')}`);
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from('comments')
    .insert({
      recipe_id: recipeId,
      user_id: user.id,
      content,
      parent_id: parentId || null,
    });

  if (error) {
    redirect(`/recipes/${recipeId}?error=${encodeURIComponent(error.message)}`);
  }

  // Create notification
  const { data: recipe } = await supabase
    .from('recipes')
    .select('user_id')
    .eq('id', recipeId)
    .single();

  if (recipe) {
    const { data: actorProfile } = await supabase
      .from('profiles')
      .select('user_name')
      .eq('id', user.id)
      .single();

    if (parentId) {
      const { data: parentComment } = await supabase
        .from('comments')
        .select('user_id')
        .eq('id', parentId)
        .single();
      if (parentComment && parentComment.user_id !== user.id) {
        await createNotification({
          userId: parentComment.user_id,
          type: 'reply',
          actorId: user.id,
          recipeId,
          commentId: parentId,
          message: `${actorProfile?.user_name || 'Someone'} replied to your comment`,
        });
      }
    } else if (recipe.user_id !== user.id) {
      await createNotification({
        userId: recipe.user_id,
        type: 'comment',
        actorId: user.id,
        recipeId,
        message: `${actorProfile?.user_name || 'Someone'} commented on your recipe`,
      });
    }
  }

  revalidatePath(`/recipes/${recipeId}`);
  redirect(`/recipes/${recipeId}#comments?success=${encodeURIComponent(parentId ? 'Reply posted!' : 'Comment posted!')}`);
}

export async function deleteComment(formData: FormData): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const commentId = formData.get('comment_id') as string;
  const recipeId = formData.get('recipe_id') as string;

  if (!commentId || !recipeId) return;

  const supabase = await createClient();

  const { data: comment } = await supabase
    .from('comments')
    .select('user_id')
    .eq('id', commentId)
    .single();

  if (!comment || comment.user_id !== user.id) {
    redirect(`/recipes/${recipeId}?error=${encodeURIComponent('You can only delete your own comments')}`);
  }

  await supabase
    .from('comments')
    .delete()
    .eq('id', commentId);

  revalidatePath(`/recipes/${recipeId}`);
}
