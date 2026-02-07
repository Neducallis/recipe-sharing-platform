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

export async function followUser(formData: FormData): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const followingId = formData.get('following_id') as string;
  if (!followingId || followingId === user.id) return;

  const supabase = await createClient();

  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: user.id, following_id: followingId });

  if (error) {
    if (error.code !== '23505') {
      redirect(`/profile?error=${encodeURIComponent(error.message)}`);
    }
  }

  if (!error) {
    const { data: actorProfile } = await supabase
      .from('profiles')
      .select('user_name')
      .eq('id', user.id)
      .single();

    await createNotification({
      userId: followingId,
      type: 'follow',
      actorId: user.id,
      message: `${actorProfile?.user_name || 'Someone'} started following you`,
    });

    const { data: profile } = await supabase
      .from('profiles')
      .select('user_name')
      .eq('id', followingId)
      .single();
    const path = profile?.user_name ? `/profile/${profile.user_name}` : getReturnPath();
    redirect(path + '?success=' + encodeURIComponent('Following!'));
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_name')
    .eq('id', followingId)
    .single();

  revalidatePath('/dashboard');
  revalidatePath(`/profile/${profile?.user_name ?? followingId}`);
}

export async function unfollowUser(formData: FormData): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const followingId = formData.get('following_id') as string;
  if (!followingId) return;

  const supabase = await createClient();

  await supabase
    .from('follows')
    .delete()
    .eq('follower_id', user.id)
    .eq('following_id', followingId);

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_name')
    .eq('id', followingId)
    .single();

  const path = profile?.user_name ? `/profile/${profile.user_name}` : getReturnPath();
  redirect(path + '?success=' + encodeURIComponent('Unfollowed'));
}
