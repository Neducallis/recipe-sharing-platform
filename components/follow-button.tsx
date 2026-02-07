import { followUser, unfollowUser } from '@/lib/supabase/follow-actions';

interface FollowButtonProps {
  profileId: string;
  isFollowing: boolean;
}

export function FollowButton({ profileId, isFollowing }: FollowButtonProps) {
  if (isFollowing) {
    return (
      <form action={unfollowUser} className="inline-block">
        <input type="hidden" name="following_id" value={profileId} />
        <button
          type="submit"
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 text-sm font-medium"
        >
          Following
        </button>
      </form>
    );
  }

  return (
    <form action={followUser} className="inline-block">
      <input type="hidden" name="following_id" value={profileId} />
      <button
        type="submit"
        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
      >
        Follow
      </button>
    </form>
  );
}
