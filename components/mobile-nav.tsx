'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Profile } from '@/supabase/types';
import { signOut } from '@/lib/supabase/auth-actions';

interface MobileNavProps {
  profile: Profile | null;
  unreadCount?: number;
}

export function MobileNav({ profile, unreadCount = 0 }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (profile) {
    return (
      <div className="md:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>

        {isOpen && (
          <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-50">
            <nav className="flex flex-col py-4">
              <Link
                href="/dashboard"
                className="px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-orange-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                href="/favorites"
                className="px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-orange-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Favorites
              </Link>
              <Link
                href="/create"
                className="px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-orange-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Create Recipe
              </Link>
              <Link
                href="/notifications"
                className="px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-orange-600 transition-colors flex items-center gap-2"
                onClick={() => setIsOpen(false)}
              >
                Notifications
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-xs font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <div className="border-t border-gray-200 mt-2 pt-2">
                <Link
                  href="/profile/edit"
                  className="px-4 py-2 text-gray-700 hover:text-orange-600 transition-colors block"
                  onClick={() => setIsOpen(false)}
                >
                  Edit Profile
                </Link>
                <Link
                  href={`/profile/${profile.user_name}`}
                  className="px-4 py-2 text-gray-700 text-sm hover:text-orange-600 transition-colors block"
                  onClick={() => setIsOpen(false)}
                >
                  @{profile.user_name}
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="mx-4 mt-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors text-center w-auto"
                  >
                    Sign Out
                  </button>
                </form>
              </div>
            </nav>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="md:hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
        aria-label="Toggle menu"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-50">
          <nav className="flex flex-col py-4">
            <Link
              href="/recipes"
              className="px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-orange-600 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Browse Recipes
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-orange-600 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Sign Up
            </Link>
            <Link
              href="/login"
              className="mx-4 mt-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors text-center"
              onClick={() => setIsOpen(false)}
            >
              Sign In
            </Link>
          </nav>
        </div>
        )}
    </div>
  );
}

