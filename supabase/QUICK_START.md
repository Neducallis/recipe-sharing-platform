# Quick Start: Supabase Database Setup

Follow these steps to set up your database:

## Step 1: Run the SQL Migration

1. Open your Supabase project dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
5. Paste it into the SQL Editor
6. Click **Run** (or press Cmd/Ctrl + Enter)

You should see "Success. No rows returned" - this means the migration ran successfully!

## Step 2: Verify Tables Were Created

1. Click **Table Editor** in the left sidebar
2. You should see these tables:
   - `profiles` (id, user_name, full_name, created_at, updated_at)
   - `recipes` (id, created_at, title, ingredients, instructions, cooking_time, difficulties, category)

## Step 3: Test the Profile Auto-Creation

1. Go to **Authentication** → **Users**
2. Create a test user (or sign up through your app if you have auth set up)
3. Check the `profiles` table - a profile should have been automatically created!

## What Was Created?

✅ **2 Tables**: profiles, recipes  
✅ **Row Level Security**: Both tables have RLS enabled with proper policies  
✅ **Indexes**: Optimized for common queries (created_at, category, difficulties)  
✅ **Triggers**: Auto-create profiles on signup, auto-update timestamps  
✅ **Foreign Keys**: Profile references auth.users for data integrity  

## Database Schema

### profiles
- `id` (UUID, Primary Key, references auth.users)
- `user_name` (TEXT, Unique, Not Null)
- `full_name` (TEXT, Nullable)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### recipes
- `id` (UUID, Primary Key)
- `created_at` (Timestamp)
- `title` (TEXT, Not Null)
- `ingredients` (TEXT, Not Null)
- `instructions` (TEXT, Not Null)
- `cooking_time` (INTEGER, Nullable)
- `difficulties` (TEXT, Nullable)
- `category` (TEXT, Nullable)

## Next: Connect to Next.js

Now you can:
1. Install Supabase: `npm install @supabase/supabase-js`
2. Set up environment variables
3. Create Supabase client utilities
4. Start building your app!
