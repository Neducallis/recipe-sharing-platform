'use client';

import { useState } from 'react';
import { createComment, deleteComment } from '@/lib/supabase/comment-actions';
import Link from 'next/link';

interface CommentWithProfile {
  id: string;
  recipe_id: string;
  user_id: string;
  content: string;
  parent_id: string | null;
  created_at: string;
  profile: { user_name: string; full_name: string | null } | null;
}

interface CommentItemProps {
  comment: CommentWithProfile;
  replies: CommentWithProfile[];
  recipeId: string;
  currentUserId: string | null;
}

function formatDate(dateStr: string) {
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

export function CommentItem({ comment, replies, recipeId, currentUserId }: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);

  const isOwner = currentUserId === comment.user_id;

  return (
    <div className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold shrink-0">
          {comment.profile?.full_name?.[0] || comment.profile?.user_name?.[0] || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-gray-900">
              {comment.profile?.user_name ? (
                <Link href={`/profile/${comment.profile.user_name}`} className="hover:text-orange-600">
                  @{comment.profile.user_name}
                </Link>
              ) : (
                'Unknown'
              )}
            </span>
            <span className="text-gray-400 text-sm">{formatDate(comment.created_at)}</span>
          </div>
          <p className="text-gray-700 mt-1 whitespace-pre-wrap">{comment.content}</p>
          <div className="flex items-center gap-3 mt-2">
            {currentUserId && (
              <button
                type="button"
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium"
              >
                {showReplyForm ? 'Cancel' : 'Reply'}
              </button>
            )}
            {isOwner && (
              <form action={deleteComment} className="inline">
                <input type="hidden" name="comment_id" value={comment.id} />
                <input type="hidden" name="recipe_id" value={recipeId} />
                <button
                  type="submit"
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                  onClick={(e) => {
                    if (!confirm('Delete this comment?')) e.preventDefault();
                  }}
                >
                  Delete
                </button>
              </form>
            )}
          </div>
          {showReplyForm && currentUserId && (
            <form action={createComment} className="mt-3" onSubmit={() => setShowReplyForm(false)}>
              <input type="hidden" name="recipe_id" value={recipeId} />
              <input type="hidden" name="parent_id" value={comment.id} />
              <textarea
                name="content"
                rows={2}
                required
                placeholder="Write a reply..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none text-gray-900 text-sm"
              />
              <button
                type="submit"
                className="mt-2 px-3 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
              >
                Reply
              </button>
            </form>
          )}
        </div>
      </div>
      {replies.length > 0 && (
        <div className="ml-12 mt-4 pl-4 border-l-2 border-gray-200 space-y-4">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              replies={[]}
              recipeId={recipeId}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
