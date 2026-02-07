import Link from 'next/link';
import { fixMissingProfile } from '@/lib/supabase/fix-profile';
import { getCurrentUserProfile } from '@/lib/supabase/auth-helpers';
import { Header } from '@/components/header';
import { redirect } from 'next/navigation';

export default async function FixProfilePage() {
  const profile = await getCurrentUserProfile();

  // If profile already exists, redirect to home
  if (profile) {
    redirect('/');
  }

  const result = await fixMissingProfile();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold mb-6">Fix Missing Profile</h1>
        
        <div className="bg-white rounded-lg shadow p-6">
          {result.error ? (
            <div className="bg-red-50 border border-red-200 rounded p-4">
              <p className="text-red-800 font-semibold">Error:</p>
              <p className="text-red-700">{result.error}</p>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded p-4">
              <p className="text-green-800 font-semibold">Success!</p>
              <p className="text-green-700">{result.message || 'Profile created successfully'}</p>
              {result.profile && (
                <div className="mt-4">
                  <p className="text-sm text-green-700">Profile details:</p>
                  <pre className="bg-green-100 p-2 rounded mt-2 text-xs overflow-auto">
                    {JSON.stringify(result.profile, null, 2)}
                  </pre>
                </div>
              )}
              <div className="mt-4">
                <Link
                  href="/"
                  className="inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Go to Homepage
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

