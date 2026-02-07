import Link from 'next/link';
import { AuthNav } from './auth-nav';
import { MobileNav } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';
import { getCurrentUserProfile } from '@/lib/supabase/auth-helpers';
import { getUnreadNotificationCount } from '@/lib/supabase/notification-actions';

export async function Header() {
  const profile = await getCurrentUserProfile();
  const unreadCount = profile ? await getUnreadNotificationCount(profile.id) : 0;

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-orange-600">Recipe Share</h1>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <AuthNav />
          </div>
          <MobileNav profile={profile} unreadCount={unreadCount} />
        </div>
      </div>
    </header>
  );
}

