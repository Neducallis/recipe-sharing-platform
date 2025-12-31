# Supabase Setup Guide

## Step 1: Get Your Supabase Credentials

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click on **Settings** (gear icon) in the left sidebar
4. Click on **API** in the settings menu
5. You'll find:
   - **Project URL** - Copy this as `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key - Copy this as `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Step 2: Create Environment Variables File

1. In your project root, create a file named `.env.local`
2. Copy the contents from `.env.example`
3. Replace the placeholder values with your actual Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

**Important:** 
- The `.env.local` file is already in `.gitignore`, so it won't be committed to version control
- Never commit your actual API keys to the repository

## Step 3: Verify Setup

After setting up the environment variables, restart your development server:

```bash
npm run dev
```

The Supabase client is now ready to use in your Next.js app!

## Usage Examples

### In Server Components:

```typescript
import { createClient } from '@/lib/supabase/server';

export default async function Page() {
  const supabase = await createClient();
  const { data: recipes } = await supabase
    .from('recipes')
    .select('*');
  
  return <div>{/* Your component */}</div>;
}
```

### In Client Components:

```typescript
'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function Component() {
  const supabase = createClient();
  const [recipes, setRecipes] = useState([]);
  
  useEffect(() => {
    supabase
      .from('recipes')
      .select('*')
      .then(({ data }) => setRecipes(data || []));
  }, []);
  
  return <div>{/* Your component */}</div>;
}
```

