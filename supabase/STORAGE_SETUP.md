# Supabase Storage Setup for Recipe Images

This guide will help you set up Supabase Storage to store recipe images.

## Step 1: Create Storage Bucket

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Navigate to **Storage** in the left sidebar
3. Click **Create a new bucket**
4. Configure the bucket:
   - **Name**: `recipe-images`
   - **Public bucket**: ✅ **Enable** (check this box so images can be viewed without authentication)
   - **File size limit**: Set to your preference (e.g., 5MB)
   - **Allowed MIME types**: Leave empty or specify image types (e.g., `image/jpeg,image/png,image/webp`)
5. Click **Create bucket**

## Step 2: Set Up Storage Policies (Recommended)

After creating the bucket, you should set up Row Level Security (RLS) policies for better security.

### Navigate to Policies

1. Go to **Storage** → **Policies**
2. Select the `recipe-images` bucket

### Policy 1: Allow authenticated users to upload images

Click **New Policy** → **Create a policy from scratch**

- **Policy name**: `Authenticated users can upload recipe images`
- **Allowed operation**: `INSERT`
- **Target roles**: `authenticated`
- **USING expression**: Leave empty
- **WITH CHECK expression**: 
  ```sql
  bucket_id = 'recipe-images'
  ```

### Policy 2: Allow authenticated users to update their own images

Click **New Policy** → **Create a policy from scratch**

- **Policy name**: `Users can update their own recipe images`
- **Allowed operation**: `UPDATE`
- **Target roles**: `authenticated`
- **USING expression**: 
  ```sql
  bucket_id = 'recipe-images' AND auth.uid()::text = (storage.foldername(name))[1]
  ```
- **WITH CHECK expression**: 
  ```sql
  bucket_id = 'recipe-images' AND auth.uid()::text = (storage.foldername(name))[1]
  ```

### Policy 3: Allow authenticated users to delete their own images

Click **New Policy** → **Create a policy from scratch**

- **Policy name**: `Users can delete their own recipe images`
- **Allowed operation**: `DELETE`
- **Target roles**: `authenticated`
- **USING expression**: 
  ```sql
  bucket_id = 'recipe-images' AND auth.uid()::text = (storage.foldername(name))[1]
  ```

### Policy 4: Allow public to view images

Click **New Policy** → **Create a policy from scratch**

- **Policy name**: `Public can view recipe images`
- **Allowed operation**: `SELECT`
- **Target roles**: `public`
- **USING expression**: 
  ```sql
  bucket_id = 'recipe-images'
  ```

## Step 3: Run Database Migration

Make sure to run the database migration to add the `image_url` column to the recipes table:

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `supabase/migrations/002_add_image_url.sql`
3. Click **Run** to execute the migration

## Testing

After setup, test the image upload functionality:

1. Create a new recipe and upload an image
2. Verify the image appears on the recipe detail page
3. Verify the image appears in the dashboard recipe cards
4. Try editing a recipe and updating the image

## Troubleshooting

### Images not appearing
- Verify the bucket is set to **Public**
- Check that Policy 4 (Public can view) is enabled
- Verify the `image_url` column exists in the recipes table

### Upload errors
- Verify Policy 1 (Authenticated users can upload) is enabled
- Check file size limits
- Verify the file type is an allowed image format

### Update/Delete errors
- Verify Policies 2 and 3 are correctly configured
- Check that the folder structure matches: `{user_id}/{filename}`

