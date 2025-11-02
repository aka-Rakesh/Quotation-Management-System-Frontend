import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useQuotationsStore } from '@/store/quotationsStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CommentItem } from './CommentItem';
import { canComment } from '@/lib/permissions';
import { Quotation } from '@/lib/types';
import { MessageSquare } from 'lucide-react';

interface CommentSectionProps {
  quotation: Quotation;
}

export const CommentSection = ({ quotation }: CommentSectionProps) => {
  const { user } = useAuthStore();
  const { addComment } = useQuotationsStore();
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!newComment.trim() || !user) return;

    setIsSubmitting(true);
    await addComment(quotation.id, {
      author: user.name,
      authorRole: user.role,
      text: newComment
    });
    setNewComment('');
    setIsSubmitting(false);
  };

  return (
    <Card className="bg-[#f4f2ed] border-[#f4f2ed]">
      <CardHeader className="bg-white">
        <CardTitle className="flex items-center gap-2 text-[#2e4928]">
          <MessageSquare className="h-5 w-5" />
          Comments & Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 bg-white">
        {canComment(user?.role!) && (
          <div className="space-y-3">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={!newComment.trim() || isSubmitting}
                size="sm"
                className="bg-[#968f7d] text-white hover:bg-[#968f7d]/90"
              >
                {isSubmitting ? 'Posting...' : 'Post Comment'}
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {quotation.comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No comments yet</p>
              {canComment(user?.role!) && (
                <p className="text-sm">Be the first to comment!</p>
              )}
            </div>
          ) : (
            quotation.comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                quotationId={quotation.id}
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
