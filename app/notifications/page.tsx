import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/supabase/auth-helpers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { markAllNotificationsRead, markNotificationRead } from '@/lib/supabase/notification-actions';

function formatRelativeTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

const NOTIFICATIONS_PER_PAGE = 20;

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || '1', 10));
  const from = (page - 1) * NOTIFICATIONS_PER_PAGE;
  const to = from + NOTIFICATIONS_PER_PAGE - 1;

  const supabase = await createClient();

  const { data: notifications, count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .range(from, to);

  const actorIds = [...new Set(notifications?.map((n) => n.actor_id) ?? [])];
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, user_name')
    .in('id', actorIds);

  const notificationsWithActors = (notifications ?? []).map((n) => ({
    ...n,
    actorName: profiles?.find((p) => p.id === n.actor_id)?.user_name ?? 'Someone',
  }));

  const unreadCount = notificationsWithActors.filter((n) => !n.read).length;
  const totalPages = count ? Math.ceil(count / NOTIFICATIONS_PER_PAGE) : 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-600 mt-1">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <form action={markAllNotificationsRead}>
              <button
                type="submit"
                className="px-4 py-2 text-orange-600 hover:text-orange-700 font-medium text-sm"
              >
                Mark all as read
              </button>
            </form>
          )}
        </div>

        {notificationsWithActors.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <p className="text-gray-600 text-lg">No notifications yet</p>
            <p className="text-gray-500 text-sm mt-1">
              When someone comments, likes, or follows you, you&apos;ll see it here.
            </p>
          </div>
        ) : (
          <div className="space-y-0 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {notificationsWithActors.map((notification) => {
              const targetPath = notification.recipe_id ? `/recipes/${notification.recipe_id}` : '/dashboard';
              return (
                <form key={notification.id} action={markNotificationRead} className="contents">
                  <input type="hidden" name="notification_id" value={notification.id} />
                  <input type="hidden" name="target_path" value={targetPath} />
                  <button
                    type="submit"
                    className={`w-full text-left block px-4 py-4 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors ${!notification.read ? 'bg-orange-50/50' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold shrink-0">
                        {notification.actorName[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900">
                          <span className="font-medium">@{notification.actorName}</span>
                          {' '}
                          {notification.type === 'like' && 'liked your recipe'}
                          {notification.type === 'comment' && 'commented on your recipe'}
                          {notification.type === 'reply' && 'replied to your comment'}
                          {notification.type === 'follow' && 'started following you'}
                        </p>
                        <p className="text-gray-500 text-sm mt-0.5">
                          {formatRelativeTime(notification.created_at)}
                        </p>
                      </div>
                    </div>
                  </button>
                </form>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-8 flex justify-center gap-2">
            {page > 1 && (
              <Link
                href={`/notifications?page=${page - 1}`}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
              >
                Previous
              </Link>
            )}
            <span className="px-4 py-2 text-gray-600">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/notifications?page=${page + 1}`}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
              >
                Next
              </Link>
            )}
          </nav>
        )}
      </main>

      <Footer />
    </div>
  );
}
