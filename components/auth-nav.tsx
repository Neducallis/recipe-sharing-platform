import { getCurrentUserProfile } from '@/lib/supabase/auth-helpers';
import { signOut } from '@/lib/supabase/auth-actions';
import Link from 'next/link';

export async function AuthNav() {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    return (
      <nav className="hidden md:flex items-center gap-4">
        <Link href="/recipes" className="text-gray-700 hover:text-orange-600 transition-colors">
          Browse Recipes
        </Link>
        <Link
          href="/signup"
          className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
        >
          Sign Up
        </Link>
        <Link
          href="/login"
          className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
        >
          Sign In
        </Link>
      </nav>
    );
  }

  return (
      <nav className="hidden md:flex items-center gap-6">
        <Link href="/dashboard" className="text-gray-700 hover:text-orange-600 transition-colors">
          Dashboard
        </Link>
      <Link href="/favorites" className="text-gray-700 hover:text-orange-600 transition-colors">
        Favorites
      </Link>
      <Link href="/create" className="text-gray-700 hover:text-orange-600 transition-colors">
        Create Recipe
      </Link>
      <div className="flex items-center gap-4">
        <Link
          href="/profile/edit"
          className="text-gray-700 text-sm hover:text-orange-600 transition-colors"
        >
          Edit Profile
        </Link>
        <Link
          href={`/profile/${profile.user_name}`}
          className="text-gray-700 text-sm hover:text-orange-600 transition-colors"
        >
          @{profile.user_name}
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700 transition-colors text-sm"
          >
            Sign Out
          </button>
        </form>
      </div>
    </nav>
  );
}

