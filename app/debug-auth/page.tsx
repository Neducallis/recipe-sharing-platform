import { getCurrentUser, getCurrentUserProfile } from '@/lib/supabase/auth-helpers';
import { createClient } from '@/lib/supabase/server';
import { Header } from '@/components/header';

export default async function DebugAuthPage() {
  const user = await getCurrentUser();
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold mb-6">Auth Debug Info</h1>
        
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <div>
            <h2 className="font-semibold text-lg mb-2">User Status</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-auto">
              {JSON.stringify({ 
                user: user ? { id: user.id, email: user.email, email_confirmed_at: user.email_confirmed_at } : null,
                hasSession: !!session,
                sessionExists: !!session?.access_token,
                profile: profile ? { id: profile.id, user_name: profile.user_name } : null
              }, null, 2)}
            </pre>
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-2">Full User Object</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>

          {session && (
            <div>
              <h2 className="font-semibold text-lg mb-2">Session Info</h2>
              <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
                {JSON.stringify({
                  expires_at: session.expires_at,
                  expires_in: session.expires_in,
                  has_access_token: !!session.access_token,
                  has_refresh_token: !!session.refresh_token,
                }, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

