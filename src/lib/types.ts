export type Role = 'manager' | 'sales_rep' | 'viewer';
export type Status = 'Pending' | 'Approved' | 'Rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Reply {
  id: number;
  author: string;
  authorRole: Role;
  text: string;
  timestamp: string;
}

export interface Comment {
  id: number;
  author: string;
  authorRole: Role;
  text: string;
  timestamp: string;
  replies?: Reply[];
}

export interface LineItem {
  sr: number;
  item: string;
  sku: string;
  qty: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface Quotation {
  id: string;
  client: string;
  amount: number;
  status: Status;
  last_updated: string;
  description?: string;
  lineItems?: LineItem[];
  subtotal?: number;
  gst?: number;
  freight?: number;
  grandTotal?: number;
  comments: Comment[];
}

export interface AuthToken {
  sub: string;
  role: Role;
  exp: number;
}
