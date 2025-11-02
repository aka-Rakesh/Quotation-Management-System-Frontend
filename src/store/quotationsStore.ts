import { create } from 'zustand';
import { Quotation, Status, Comment, Reply, Role } from '@/lib/types';
import { mockApi } from '@/lib/mockApi';
import { toast } from 'sonner';

interface QuotationsState {
  quotations: Quotation[];
  loading: boolean;
  error: string | null;
  fetchQuotations: () => Promise<void>;
  updateQuotationStatus: (id: string, status: Status, reason?: string, userName?: string, userRole?: Role) => Promise<void>;
  updateQuotation: (id: string, updates: Partial<Quotation>) => Promise<void>;
  addComment: (quotationId: string, comment: Omit<Comment, 'id' | 'timestamp' | 'replies'>) => Promise<void>;
  addReply: (quotationId: string, commentId: number, reply: Omit<Reply, 'id' | 'timestamp'>) => Promise<void>;
}

export const useQuotationsStore = create<QuotationsState>((set, get) => ({
  quotations: [],
  loading: false,
  error: null,

  fetchQuotations: async () => {
    set({ loading: true, error: null });
    try {
      const quotations = await mockApi.getQuotations();
      set({ quotations, loading: false });
    } catch (error) {
      set({ error: 'Failed to fetch quotations', loading: false });
    }
  },

  updateQuotationStatus: async (id: string, status: Status, reason?: string, userName?: string, userRole?: Role) => {
    const { quotations } = get();
    const oldQuotation = quotations.find(q => q.id === id);
    if (!oldQuotation) return;

    // Optimistic update
    set({
      quotations: quotations.map(q =>
        q.id === id ? { ...q, status, last_updated: new Date().toISOString().split('T')[0] } : q
      )
    });

    try {
      await mockApi.updateQuotation(id, { status });
      
      // If rejected with reason, add it as a comment automatically
      if (status === 'Rejected' && reason?.trim() && userName && userRole) {
        // Add rejection reason as a comment
        await get().addComment(id, {
          author: userName,
          authorRole: userRole,
          text: `Rejection reason: ${reason}`
        });
        toast.success('Quotation rejected with reason');
      } else {
        toast.success(`Quotation ${status.toLowerCase()}`);
      }
    } catch (error) {
      // Rollback on error
      set({ quotations });
      toast.error('Failed to update quotation');
    }
  },

  updateQuotation: async (id: string, updates: Partial<Quotation>) => {
    const { quotations } = get();
    const oldQuotation = quotations.find(q => q.id === id);
    if (!oldQuotation) return;

    // If quotation was approved and manager is making changes, change status to Pending
    const statusUpdate = oldQuotation.status === 'Approved' ? { status: 'Pending' as Status } : {};
    
    // Optimistic update
    set({
      quotations: quotations.map(q =>
        q.id === id ? { 
          ...q, 
          ...updates, 
          ...statusUpdate,
          last_updated: new Date().toISOString().split('T')[0] 
        } : q
      )
    });

    try {
      await mockApi.updateQuotation(id, { ...updates, ...statusUpdate });
      if (statusUpdate.status) {
        toast.success('Changes saved. Status changed to Pending for review.');
      } else {
        toast.success('Changes saved');
      }
    } catch (error) {
      // Rollback on error
      set({ quotations });
      toast.error('Failed to save changes');
    }
  },

  addComment: async (quotationId: string, comment: Omit<Comment, 'id' | 'timestamp' | 'replies'>) => {
    const { quotations } = get();
    const quotation = quotations.find(q => q.id === quotationId);
    if (!quotation) return;

    const tempComment: Comment = {
      ...comment,
      id: Date.now(),
      timestamp: new Date().toISOString(),
      replies: []
    };

    // Optimistic update
    set({
      quotations: quotations.map(q =>
        q.id === quotationId
          ? { ...q, comments: [...q.comments, tempComment] }
          : q
      )
    });

    try {
      const newComment = await mockApi.addComment(quotationId, comment);
      // Replace temp comment with real one
      set({
        quotations: quotations.map(q =>
          q.id === quotationId
            ? {
                ...q,
                comments: q.comments.map(c =>
                  c.id === tempComment.id ? newComment : c
                )
              }
            : q
        )
      });
      toast.success('Comment added');
    } catch (error) {
      // Rollback on error
      set({
        quotations: quotations.map(q =>
          q.id === quotationId
            ? { ...q, comments: q.comments.filter(c => c.id !== tempComment.id) }
            : q
        )
      });
      toast.error('Failed to add comment');
    }
  },

  addReply: async (quotationId: string, commentId: number, reply: Omit<Reply, 'id' | 'timestamp'>) => {
    const { quotations } = get();
    const quotation = quotations.find(q => q.id === quotationId);
    if (!quotation) return;

    const tempReply: Reply = {
      ...reply,
      id: Date.now(),
      timestamp: new Date().toISOString()
    };

    // Optimistic update
    set({
      quotations: quotations.map(q =>
        q.id === quotationId
          ? {
              ...q,
              comments: q.comments.map(c =>
                c.id === commentId
                  ? { ...c, replies: [...(c.replies || []), tempReply] }
                  : c
              )
            }
          : q
      )
    });

    try {
      const newReply = await mockApi.addReply(quotationId, commentId, reply);
      // Replace temp reply with real one
      set({
        quotations: quotations.map(q =>
          q.id === quotationId
            ? {
                ...q,
                comments: q.comments.map(c =>
                  c.id === commentId
                    ? {
                        ...c,
                        replies: (c.replies || []).map(r =>
                          r.id === tempReply.id ? newReply : r
                        )
                      }
                    : c
                )
              }
            : q
        )
      });
      toast.success('Reply added');
    } catch (error) {
      // Rollback on error
      set({
        quotations: quotations.map(q =>
          q.id === quotationId
            ? {
                ...q,
                comments: q.comments.map(c =>
                  c.id === commentId
                    ? { ...c, replies: (c.replies || []).filter(r => r.id !== tempReply.id) }
                    : c
                )
              }
            : q
        )
      });
      toast.error('Failed to add reply');
    }
  }
}));
