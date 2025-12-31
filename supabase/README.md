# Supabase Database Setup

This directory contains SQL migration files for setting up the Recipe Sharing Platform database.

## Setup Instructions

### 1. Run the Initial Schema Migration

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `migrations/001_initial_schema.sql`
4. Click **Run** to execute the migration

### 2. Add Image URL Column to Recipes Table

After running the initial schema migration, you need to add the `image_url` column:

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `migrations/002_add_image_url.sql`
3. Click **Run** to execute the migration

### 3. Set Up Storage Bucket for Recipe Images

After running the migrations, you need to create a storage bucket for recipe images. See `STORAGE_SETUP.md` for detailed instructions.

**Quick Setup:**
1. Go to **Storage** in your Supabase dashboard
2. Click **Create a new bucket**
3. Name it: `recipe-images`
4. Make it **Public** (so images can be viewed without authentication)
5. Click **Create bucket**

For detailed storage policies setup, see `STORAGE_SETUP.md`.

### 4. Set Up Storage Policies (Optional but Recommended)

After creating the bucket, you may want to add policies. Go to **Storage** → **Policies** → `recipe-images` and add:

**Policy: Allow authenticated users to upload images**
```sql
CREATE POLICY "Authenticated users can upload recipe images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'recipe-images');
```

**Policy: Allow authenticated users to update their own images**
```sql
CREATE POLICY "Users can update their own recipe images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'recipe-images' AND auth.uid()::text = (storage.foldername(name))[1]);
```

**Policy: Allow authenticated users to delete their own images**
```sql
CREATE POLICY "Users can delete their own recipe images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'recipe-images' AND auth.uid()::text = (storage.foldername(name))[1]);
```

**Policy: Allow public to view images**
```sql
CREATE POLICY "Public can view recipe images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'recipe-images');
```

## Database Schema Overview

### Tables Created

1. **profiles** - User profiles extending Supabase Auth
   - Fields: id, user_name, full_name, created_at, updated_at

2. **recipes** - Recipe data with ingredients and instructions
   - Fields: id, created_at, title, description, ingredients, instructions, cooking_time, difficulties, category, user_id, image_url

### Key Features

- ✅ Row Level Security (RLS) enabled on all tables
- ✅ Automatic profile creation on user signup
- ✅ Automatic `updated_at` timestamp updates
- ✅ Indexes for optimized queries (created_at, category, difficulties)
- ✅ Foreign key constraints for data integrity

## Next Steps

After running the migration:

1. Install Supabase client library: `npm install @supabase/supabase-js`
2. Create environment variables file (`.env.local`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. Set up Supabase client utilities in your Next.js app
4. Implement authentication flows
5. Connect your UI to the database

