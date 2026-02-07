'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';

export async function updateProfile(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const fullName = (formData.get('full_name') as string)?.trim() || null;
  const bio = (formData.get('bio') as string)?.trim() || null;
  const userName = (formData.get('user_name') as string)?.trim();

  if (!userName || userName.length < 3) {
    redirect('/profile/edit?error=' + encodeURIComponent('Username must be at least 3 characters'));
  }

  const supabase = await createClient();

  // Check if new username is taken (and not by current user)
  if (userName) {
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_name', userName)
      .neq('id', user.id)
      .maybeSingle();

    if (existing) {
      redirect('/profile/edit?error=' + encodeURIComponent('Username is already taken'));
    }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      bio,
      user_name: userName,
    })
    .eq('id', user.id);

  if (error) {
    redirect('/profile/edit?error=' + encodeURIComponent(error.message));
  }

  revalidatePath('/profile/edit');
  revalidatePath(`/profile/${userName}`);
  revalidatePath('/dashboard');
  redirect(`/profile/${userName}?success=${encodeURIComponent('Profile updated!')}`);
}
