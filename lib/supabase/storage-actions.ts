'use server';

import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';
import { redirect } from 'next/navigation';

/**
 * Upload recipe image to Supabase Storage
 * @param file - The image file to upload
 * @param recipeId - Optional recipe ID for updating existing recipes
 * @returns The public URL of the uploaded image
 */
export async function uploadRecipeImage(file: File, recipeId?: string): Promise<string> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = recipeId 
    ? `${recipeId}-${Date.now()}.${fileExt}`
    : `${Date.now()}.${fileExt}`;
  const filePath = `${user.id}/${fileName}`;

  // Convert File to ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from('recipe-images')
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('recipe-images')
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}

