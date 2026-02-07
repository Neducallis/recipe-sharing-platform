import { getCurrentUserProfile } from '@/lib/supabase/auth-helpers';
import { signOut } from '@/lib/supabase/auth-actions';
import { getUnreadNotificationCount } from '@/lib/supabase/notification-actions';
import Link from 'next/link';

export async function AuthNav() {
  const profile = await getCurrentUserProfile();
  const unreadCount = profile ? await getUnreadNotificationCount(profile.id) : 0;

  if (!profile) {
    return (
      <nav className="hidden md:flex items-center gap-4">
        <Link href="/recipes" className="text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-500 transition-colors">
          Browse Recipes
        </Link>
        <Link
          href="/signup"
          className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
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
        <Link href="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-500 transition-colors">
          Dashboard
        </Link>
      <Link href="/favorites" className="text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-500 transition-colors">
        Favorites
      </Link>
      <Link href="/create" className="text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-500 transition-colors">
        Create Recipe
      </Link>
      <div className="flex items-center gap-4">
        <Link
          href="/notifications"
          className="relative p-2 text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-500 transition-colors"
          aria-label="Notifications"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
        <Link
          href="/profile/edit"
          className="text-gray-700 dark:text-gray-300 text-sm hover:text-orange-600 dark:hover:text-orange-500 transition-colors"
        >
          Edit Profile
        </Link>
        <Link
          href={`/profile/${profile.user_name}`}
          className="text-gray-700 dark:text-gray-300 text-sm hover:text-orange-600 dark:hover:text-orange-500 transition-colors"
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

