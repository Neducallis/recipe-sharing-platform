import { createComment } from '@/lib/supabase/comment-actions';
import Link from 'next/link';
import { CommentItem } from './comment-item';

interface CommentWithProfile {
  id: string;
  recipe_id: string;
  user_id: string;
  content: string;
  parent_id: string | null;
  created_at: string;
  profile: { user_name: string; full_name: string | null } | null;
}

interface RecipeCommentsProps {
  recipeId: string;
  comments: CommentWithProfile[];
  currentUserId: string | null;
}

export function RecipeComments({ recipeId, comments, currentUserId }: RecipeCommentsProps) {
  const topLevelComments = comments.filter((c) => !c.parent_id);
  const commentsByParent = comments.reduce<Record<string, CommentWithProfile[]>>((acc, c) => {
    if (c.parent_id) {
      if (!acc[c.parent_id]) acc[c.parent_id] = [];
      acc[c.parent_id].push(c);
    }
    return acc;
  }, {});

  return (
    <div id="comments" className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Comments {topLevelComments.length > 0 && `(${comments.length})`}
      </h2>

      {currentUserId ? (
        <form action={createComment} className="mb-6">
          <input type="hidden" name="recipe_id" value={recipeId} />
          <textarea
            name="content"
            rows={3}
            required
            placeholder="Add a comment..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900 mb-3"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
          >
            Post Comment
          </button>
        </form>
      ) : (
        <p className="mb-6 text-gray-600 text-sm">
          <Link href="/login" className="text-orange-600 hover:text-orange-700 font-medium">
            Sign in
          </Link>
          {' '}to leave a comment.
        </p>
      )}

      {topLevelComments.length === 0 ? (
        <p className="text-gray-500 text-sm">No comments yet. Be the first to share your thoughts!</p>
      ) : (
        <div className="space-y-4">
          {topLevelComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              replies={commentsByParent[comment.id] ?? []}
              recipeId={recipeId}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
