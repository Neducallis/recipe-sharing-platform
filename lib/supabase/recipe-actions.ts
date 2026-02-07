'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from './server';
import { getCurrentUser } from './auth-helpers';
import { uploadRecipeImage } from './storage-actions';

export async function createRecipe(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  // Get and validate image file
  const imageFile = formData.get('image') as File | null;
  if (!imageFile || imageFile.size === 0) {
    redirect(`/create?error=${encodeURIComponent('Featured image is required')}`);
  }

  // Upload image first
  let imageUrl: string;
  try {
    imageUrl = await uploadRecipeImage(imageFile);
  } catch (error) {
    redirect(`/create?error=${encodeURIComponent(error instanceof Error ? error.message : 'Failed to upload image')}`);
  }

  const supabase = await createClient();

  const recipeData = {
    title: formData.get('title') as string,
    description: formData.get('description') as string || null,
    ingredients: formData.get('ingredients') as string,
    instructions: formData.get('instructions') as string,
    cooking_time: formData.get('cooking_time') 
      ? parseInt(formData.get('cooking_time') as string) 
      : null,
    difficulties: formData.get('difficulties') as string || null,
    category: formData.get('category') as string || null,
    user_id: user.id,
    image_url: imageUrl,
  };

  const { data, error } = await supabase
    .from('recipes')
    .insert(recipeData)
    .select()
    .single();

  if (error) {
    redirect(`/create?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath('/dashboard');
  redirect(`/recipes/${data.id}`);
}

export async function deleteRecipe(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const recipeId = formData.get('recipe_id') as string;
  const supabase = await createClient();

  // First verify the user owns this recipe
  const { data: recipe } = await supabase
    .from('recipes')
    .select('user_id')
    .eq('id', recipeId)
    .single();

  if (!recipe || recipe.user_id !== user.id) {
    redirect(`/recipes/${recipeId}?error=${encodeURIComponent('You do not have permission to delete this recipe')}`);
  }

  const { error } = await supabase
    .from('recipes')
    .delete()
    .eq('id', recipeId);

  if (error) {
    redirect(`/recipes/${recipeId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function updateRecipe(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const recipeId = formData.get('recipe_id') as string;
  const supabase = await createClient();

  // First verify the user owns this recipe
  const { data: recipe } = await supabase
    .from('recipes')
    .select('user_id')
    .eq('id', recipeId)
    .single();

  if (!recipe || recipe.user_id !== user.id) {
    redirect(`/recipes/${recipeId}?error=${encodeURIComponent('You do not have permission to edit this recipe')}`);
  }

  // Get image file (optional for update - only update if new file is provided)
  const imageFile = formData.get('image') as File | null;
  let imageUrl: string | undefined;

  if (imageFile && imageFile.size > 0) {
    try {
      imageUrl = await uploadRecipeImage(imageFile, recipeId);
    } catch (error) {
      redirect(`/recipes/${recipeId}/edit?error=${encodeURIComponent(error instanceof Error ? error.message : 'Failed to upload image')}`);
    }
  }

  const recipeData: {
    title: string;
    description: string | null;
    ingredients: string;
    instructions: string;
    cooking_time: number | null;
    difficulties: string | null;
    category: string | null;
    image_url?: string;
  } = {
    title: formData.get('title') as string,
    description: formData.get('description') as string || null,
    ingredients: formData.get('ingredients') as string,
    instructions: formData.get('instructions') as string,
    cooking_time: formData.get('cooking_time')
      ? parseInt(formData.get('cooking_time') as string)
      : null,
    difficulties: formData.get('difficulties') as string || null,
    category: formData.get('category') as string || null,
  };

  // Only update image_url if a new image was uploaded
  if (imageUrl) {
    recipeData.image_url = imageUrl;
  }

  const { data, error } = await supabase
    .from('recipes')
    .update(recipeData)
    .eq('id', recipeId)
    .select()
    .single();

  if (error) {
    redirect(`/recipes/${recipeId}/edit?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath('/dashboard');
  revalidatePath(`/recipes/${recipeId}`);
  redirect(`/recipes/${data.id}`);
}

