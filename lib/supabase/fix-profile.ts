'use server';

import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';

/**
 * Fix missing profile - creates a profile if user exists but profile doesn't
 */
export async function fixMissingProfile() {
  const user = await getCurrentUser();
  
  if (!user) {
    return { error: 'No authenticated user' };
  }

  const supabase = await createClient();

  // Check if profile already exists
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .single();

  if (existingProfile) {
    return { success: true, message: 'Profile already exists' };
  }

  // Create profile from user metadata
  const profileData: {
    id: string;
    user_name: string;
    full_name?: string | null;
    email: string;
  } = {
    id: user.id,
    user_name: user.user_metadata?.user_name || `user_${user.id.slice(0, 8)}`,
    full_name: user.user_metadata?.full_name || null,
    email: user.email || '',
  };

  const { data: profile, error } = await supabase
    .from('profiles')
    .insert(profileData)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  return { success: true, profile };
}

