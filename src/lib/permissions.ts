import { Role } from './types';

export const canApproveReject = (role: Role): boolean => {
  return role === 'manager';
};

export const canEdit = (role: Role): boolean => {
  return role === 'manager';
};

export const canComment = (role: Role): boolean => {
  return role === 'manager' || role === 'sales_rep';
};

export const canReply = (role: Role): boolean => {
  return role === 'manager';
};

export const canSeeReply = (userRole: Role, replyRole: Role): boolean => {
  return userRole === replyRole;
};
