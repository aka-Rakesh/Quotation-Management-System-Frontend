import { Quotation, Comment, Reply } from './types';

const DELAY = 1000;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock data
const mockQuotations: Quotation[] = [
  {
    id: 'Q-101',
    client: 'Acme Corp',
    amount: 12000,
    status: 'Pending',
    last_updated: '2025-10-20',
    description: 'Annual software license renewal',
    comments: [
      {
        id: 1,
        author: 'John Doe',
        authorRole: 'sales_rep',
        text: 'Client requested 10% discount.',
        timestamp: '2025-10-21T10:00:00Z',
        replies: [
          {
            id: 11,
            author: 'Jane Smith',
            authorRole: 'manager',
            text: 'Approved 5% discount only.',
            timestamp: '2025-10-21T11:00:00Z'
          }
        ]
      }
    ]
  },
  {
    id: 'Q-102',
    client: 'TechStart Inc',
    amount: 25000,
    status: 'Approved',
    last_updated: '2025-10-18',
    description: 'Enterprise package with support',
    comments: []
  },
  {
    id: 'Q-103',
    client: 'Global Solutions',
    amount: 8500,
    status: 'Rejected',
    last_updated: '2025-10-15',
    description: 'Basic package for small team',
    comments: [
      {
        id: 2,
        author: 'Jane Smith',
        authorRole: 'manager',
        text: 'Budget constraints on client side.',
        timestamp: '2025-10-16T09:00:00Z',
        replies: []
      }
    ]
  },
  {
    id: 'Q-104',
    client: 'Innovation Labs',
    amount: 45000,
    status: 'Pending',
    last_updated: '2025-10-22',
    description: 'Custom development and integration services',
    comments: []
  },
  {
    id: 'Q-105',
    client: 'Retail Partners Ltd',
    amount: 15000,
    status: 'Approved',
    last_updated: '2025-10-19',
    description: 'Point of sale system upgrade',
    comments: []
  }
];

let quotationsData = [...mockQuotations];
let nextCommentId = 100;
let nextReplyId = 1000;

export const mockApi = {
  async getQuotations(): Promise<Quotation[]> {
    await delay(DELAY);
    return [...quotationsData];
  },

  async getQuotation(id: string): Promise<Quotation | null> {
    await delay(DELAY);
    const quotation = quotationsData.find(q => q.id === id);
    return quotation ? { ...quotation } : null;
  },

  async updateQuotation(id: string, updates: Partial<Quotation>): Promise<Quotation> {
    await delay(DELAY);
    const index = quotationsData.findIndex(q => q.id === id);
    if (index === -1) throw new Error('Quotation not found');
    
    quotationsData[index] = {
      ...quotationsData[index],
      ...updates,
      last_updated: new Date().toISOString().split('T')[0]
    };
    
    return { ...quotationsData[index] };
  },

  async addComment(quotationId: string, comment: Omit<Comment, 'id' | 'timestamp' | 'replies'>): Promise<Comment> {
    await delay(DELAY);
    const quotation = quotationsData.find(q => q.id === quotationId);
    if (!quotation) throw new Error('Quotation not found');

    const newComment: Comment = {
      ...comment,
      id: nextCommentId++,
      timestamp: new Date().toISOString(),
      replies: []
    };

    quotation.comments.push(newComment);
    return { ...newComment };
  },

  async addReply(quotationId: string, commentId: number, reply: Omit<Reply, 'id' | 'timestamp'>): Promise<Reply> {
    await delay(DELAY);
    const quotation = quotationsData.find(q => q.id === quotationId);
    if (!quotation) throw new Error('Quotation not found');

    const comment = quotation.comments.find(c => c.id === commentId);
    if (!comment) throw new Error('Comment not found');

    const newReply: Reply = {
      ...reply,
      id: nextReplyId++,
      timestamp: new Date().toISOString()
    };

    if (!comment.replies) comment.replies = [];
    comment.replies.push(newReply);
    
    return { ...newReply };
  }
};
