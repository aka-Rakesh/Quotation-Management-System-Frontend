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
    lineItems: [
      {
        sr: 1,
        item: 'Corrugated Pipe 25mm PP',
        sku: 'NFC25',
        qty: 500,
        unit: 'M',
        rate: 24.50,
        amount: 12250
      },
      {
        sr: 2,
        item: 'GI Fan Box Medium 3" x 18"',
        sku: 'GFB3OCT',
        qty: 40,
        unit: 'PC',
        rate: 220.00,
        amount: 8800
      },
      {
        sr: 3,
        item: 'PVC Conduit 20mm Medium',
        sku: 'PVC20M',
        qty: 600,
        unit: 'M',
        rate: 14.40,
        amount: 8640
      }
    ],
    subtotal: 29690,
    gst: 5344.20,
    freight: 1000,
    grandTotal: 36034.20,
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
    lineItems: [
      {
        sr: 1,
        item: 'Enterprise License',
        sku: 'ENT-LIC-001',
        qty: 10,
        unit: 'PC',
        rate: 2000,
        amount: 20000
      },
      {
        sr: 2,
        item: 'Support Package',
        sku: 'SUP-PKG-001',
        qty: 1,
        unit: 'YR',
        rate: 5000,
        amount: 5000
      }
    ],
    subtotal: 25000,
    gst: 4500,
    freight: 0,
    grandTotal: 29500,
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
  },
  {
    id: 'Q-106',
    client: 'DataFlow Systems',
    amount: 32000,
    status: 'Pending',
    last_updated: '2025-10-23',
    description: 'Data analytics platform subscription',
    comments: []
  },
  {
    id: 'Q-107',
    client: 'CloudConnect Ltd',
    amount: 18000,
    status: 'Pending',
    last_updated: '2025-10-24',
    description: 'Cloud infrastructure migration services',
    comments: []
  },
  {
    id: 'Q-108',
    client: 'MedTech Solutions',
    amount: 55000,
    status: 'Approved',
    last_updated: '2025-10-17',
    description: 'Healthcare management system implementation',
    comments: []
  },
  {
    id: 'Q-109',
    client: 'Green Energy Corp',
    amount: 22000,
    status: 'Rejected',
    last_updated: '2025-10-14',
    description: 'Renewable energy monitoring dashboard',
    comments: []
  },
  {
    id: 'Q-110',
    client: 'FinTech Innovations',
    amount: 67000,
    status: 'Pending',
    last_updated: '2025-10-25',
    description: 'Payment processing platform integration',
    comments: []
  },
  {
    id: 'Q-111',
    client: 'EduPlatform Inc',
    amount: 28000,
    status: 'Approved',
    last_updated: '2025-10-20',
    description: 'Learning management system license',
    comments: []
  },
  {
    id: 'Q-112',
    client: 'AutoParts Direct',
    amount: 14500,
    status: 'Pending',
    last_updated: '2025-10-26',
    description: 'Inventory management system upgrade',
    comments: []
  },
  {
    id: 'Q-113',
    client: 'FoodDelivery Pro',
    amount: 19000,
    status: 'Approved',
    last_updated: '2025-10-21',
    description: 'Order management and tracking system',
    comments: []
  },
  {
    id: 'Q-114',
    client: 'RealEstate Hub',
    amount: 41000,
    status: 'Pending',
    last_updated: '2025-10-27',
    description: 'Property listing and CRM platform',
    comments: []
  },
  {
    id: 'Q-115',
    client: 'TravelAgency Plus',
    amount: 16500,
    status: 'Rejected',
    last_updated: '2025-10-13',
    description: 'Booking system integration',
    comments: []
  },
  {
    id: 'Q-116',
    client: 'Logistics Network',
    amount: 35000,
    status: 'Pending',
    last_updated: '2025-10-28',
    description: 'Fleet management and tracking solution',
    comments: []
  },
  {
    id: 'Q-117',
    client: 'Marketplace Pro',
    amount: 49000,
    status: 'Approved',
    last_updated: '2025-10-22',
    description: 'Multi-vendor e-commerce platform',
    comments: []
  },
  {
    id: 'Q-118',
    client: 'HealthCare Plus',
    amount: 72000,
    status: 'Pending',
    last_updated: '2025-10-29',
    description: 'Electronic health records system',
    comments: []
  },
  {
    id: 'Q-119',
    client: 'Manufacturing Solutions',
    amount: 38000,
    status: 'Approved',
    last_updated: '2025-10-23',
    description: 'Production planning and scheduling tool',
    comments: []
  },
  {
    id: 'Q-120',
    client: 'Content Creator Studio',
    amount: 12500,
    status: 'Pending',
    last_updated: '2025-10-30',
    description: 'Content management and publishing system',
    comments: []
  },
  {
    id: 'Q-121',
    client: 'FitnessChain Corp',
    amount: 27000,
    status: 'Rejected',
    last_updated: '2025-10-12',
    description: 'Gym membership and class booking platform',
    comments: []
  },
  {
    id: 'Q-122',
    client: 'Security Systems Ltd',
    amount: 44000,
    status: 'Pending',
    last_updated: '2025-10-31',
    description: 'Access control and surveillance software',
    comments: []
  },
  {
    id: 'Q-123',
    client: 'EventPlanner Pro',
    amount: 21000,
    status: 'Approved',
    last_updated: '2025-10-24',
    description: 'Event management and ticketing system',
    comments: []
  },
  {
    id: 'Q-124',
    client: 'Investment Group',
    amount: 89000,
    status: 'Pending',
    last_updated: '2025-11-01',
    description: 'Portfolio management and analytics platform',
    comments: []
  },
  {
    id: 'Q-125',
    client: 'LegalTech Solutions',
    amount: 52000,
    status: 'Approved',
    last_updated: '2025-10-25',
    description: 'Document management and case tracking system',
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
