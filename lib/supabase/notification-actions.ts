'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';

export type NotificationType = 'comment' | 'reply' | 'like' | 'follow';

export async function createNotification(params: {
  userId: string;
  type: NotificationType;
  actorId: string;
  recipeId?: string;
  commentId?: string;
  message: string;
}): Promise<void> {
  const { userId, type, actorId, recipeId, commentId, message } = params;

  // Don't notify yourself
  if (userId === actorId) return;

  const supabase = await createClient();

  await supabase.from('notifications').insert({
    user_id: userId,
    type,
    actor_id: actorId,
    recipe_id: recipeId || null,
    comment_id: commentId || null,
    message,
  });
}

export async function markNotificationRead(formData: FormData): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const notificationId = formData.get('notification_id') as string;
  const targetPath = (formData.get('target_path') as string) || '/dashboard';
  if (!notificationId) return;

  const supabase = await createClient();

  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId)
    .eq('user_id', user.id);

  revalidatePath('/notifications');
  redirect(targetPath);
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);
  return count ?? 0;
}

export async function markAllNotificationsRead(): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', user.id)
    .eq('read', false);

  revalidatePath('/notifications');
}
