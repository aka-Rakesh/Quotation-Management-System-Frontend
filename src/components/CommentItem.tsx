import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useQuotationsStore } from '@/store/quotationsStore';
import { UserAvatar } from './UserAvatar';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Comment } from '@/lib/types';
import { canReply, canSeeReply } from '@/lib/permissions';
import { formatDistanceToNow } from 'date-fns';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface CommentItemProps {
  comment: Comment;
  quotationId: string;
}

export const CommentItem = ({ comment, quotationId }: CommentItemProps) => {
  const { user } = useAuthStore();
  const { addReply } = useQuotationsStore();
  const [showReplies, setShowReplies] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const visibleReplies = comment.replies?.filter(reply =>
    canSeeReply(user?.role!, reply.authorRole)
  ) || [];

  const handleSubmitReply = async () => {
    if (!replyText.trim() || !user) return;

    setIsSubmitting(true);
    await addReply(quotationId, comment.id, {
      author: user.name,
      authorRole: user.role,
      text: replyText
    });
    setReplyText('');
    setIsSubmitting(false);
    setIsReplying(false);
    setShowReplies(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <UserAvatar name={comment.author} className="h-8 w-8" />
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-[#968f7d]/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm">{comment.author}</span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm">{comment.text}</p>
          </div>

          <div className="flex items-center gap-3 mt-2 text-sm">
            {canReply(user?.role!) && (
              <button
                onClick={() => setIsReplying(!isReplying)}
                className="text-muted-foreground hover:text-foreground"
              >
                Reply
              </button>
            )}

            {visibleReplies.length > 0 && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                {showReplies ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Hide replies ({visibleReplies.length})
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    View replies ({visibleReplies.length})
                  </>
                )}
              </button>
            )}
          </div>

          {isReplying && (
            <div className="mt-3 space-y-2">
              <Textarea
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
                className="text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsReplying(false);
                    setReplyText('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSubmitReply}
                  disabled={!replyText.trim() || isSubmitting}
                  className="bg-[#968f7d] text-white hover:bg-[#968f7d]/90"
                >
                  {isSubmitting ? 'Posting...' : 'Reply'}
                </Button>
              </div>
            </div>
          )}

          {showReplies && visibleReplies.length > 0 && (
            <div className="mt-3 space-y-3 pl-4 border-l-2 border-border">
              {visibleReplies.map((reply) => (
                <div key={reply.id} className="flex gap-3">
                  <UserAvatar name={reply.author} className="h-7 w-7" />
                  <div className="flex-1 min-w-0">
                    <div className="bg-white border border-[#968f7d]/20 rounded-lg p-2.5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-xs">{reply.author}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(reply.timestamp), { addSuffix: true })}
                        </span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          {reply.authorRole}
                        </span>
                      </div>
                      <p className="text-xs">{reply.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
