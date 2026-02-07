import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { updateProfile } from '@/lib/supabase/profile-actions';
import { getCurrentUserProfile } from '@/lib/supabase/auth-helpers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { AuthFormError } from '@/components/auth-form-error';
import { Suspense } from 'react';

export default async function EditProfilePage() {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href={`/profile/${profile.user_name}`}
            className="text-orange-600 hover:text-orange-700 transition-colors inline-flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Profile
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-4">Edit Profile</h1>
          <p className="text-gray-600 mt-1">
            Update your profile details to personalize your Recipe Share presence
          </p>
        </div>

        <Suspense fallback={null}>
          <AuthFormError />
        </Suspense>

        <form
          action={updateProfile}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6 mt-6"
        >
          {/* Username */}
          <div>
            <label htmlFor="user_name" className="block text-sm font-medium text-gray-700 mb-2">
              Username <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="user_name"
              name="user_name"
              required
              minLength={3}
              defaultValue={profile.user_name}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              placeholder="e.g., chef_maria"
            />
            <p className="mt-1 text-sm text-gray-600">
              Your unique username (at least 3 characters). This appears in your profile URL.
            </p>
          </div>

          {/* Full Name */}
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              defaultValue={profile.full_name ?? ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              placeholder="e.g., Maria Garcia"
            />
          </div>

          {/* Bio */}
          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={4}
              defaultValue={profile.bio ?? ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900"
              placeholder="Tell other food lovers a bit about yourself..."
            />
            <p className="mt-1 text-sm text-gray-600">
              A short description that appears on your public profile
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
            <Link
              href={`/profile/${profile.user_name}`}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              Save Changes
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
