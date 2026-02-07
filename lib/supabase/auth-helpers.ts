import { createClient } from './server';

/**
 * Get the current authenticated user
 * @returns User object if authenticated, null otherwise
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Get the current user's profile
 * Automatically creates a profile if user exists but profile doesn't
 * @returns Profile object if exists, null otherwise
 */
export async function getCurrentUserProfile() {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  // If profile doesn't exist, try to create it automatically
  if (!profile) {
    // Start with username from metadata or generate one
    const baseUsername = user.user_metadata?.user_name || `user_${user.id.slice(0, 8)}`;
    let username = baseUsername;
    
    // Check if username already exists and generate a unique one if needed
    let attemptCount = 0;
    while (attemptCount < 10) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_name', username)
        .maybeSingle();
      
      // If username doesn't exist, we can use it
      if (!existing) {
        break;
      }
      
      // Generate a unique username with timestamp and random component
      const timestamp = Date.now().toString(36);
      const random = Math.random().toString(36).substring(2, 6);
      username = `${baseUsername}_${timestamp}_${random}`;
      attemptCount++;
    }

    const profileData: {
      id: string;
      user_name: string;
      full_name: string | null;
      email: string | null;
    } = {
      id: user.id,
      user_name: username,
      full_name: user.user_metadata?.full_name || null,
      email: user.email || user.user_metadata?.email || null,
    };

    const { data: newProfile, error } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single();

    if (error) {
      // If it's a duplicate key error on the primary key (id), profile was created by trigger
      // or another process - fetch it instead (with a small delay to allow trigger to complete)
      if (error.code === '23505' && error.message?.includes('profiles_pkey')) {
        // Small delay to allow database trigger to complete
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        
        // If profile exists, use it (it should always exist if we got this error)
        profile = existingProfile || null;
      }
      // If it's a duplicate username, try with a completely unique username
      else if (error.code === '23505' && error.message?.includes('user_name')) {
        const finalUsername = `user_${user.id}_${Date.now()}`;
        const retryData = {
          ...profileData,
          user_name: finalUsername,
        };
        
        const { data: retryProfile, error: retryError } = await supabase
          .from('profiles')
          .insert(retryData)
          .select()
          .single();
        
        if (retryError) {
          // If retry also fails with primary key error, profile exists - fetch it
          if (retryError.code === '23505' && retryError.message?.includes('profiles_pkey')) {
            // Small delay to allow database trigger to complete
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const { data: existingProfile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', user.id)
              .maybeSingle();
            
            profile = existingProfile || null;
          } else {
            // Other error, log and return null
            return null;
          }
        } else {
          profile = retryProfile;
        }
      } else {
        // Other error, log and return null
        return null;
      }
    } else {
      profile = newProfile;
    }
  }

  return profile;
}

