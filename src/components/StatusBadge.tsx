import { Status } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        status === 'Approved' && 'bg-success/10 text-success',
        status === 'Pending' && 'bg-warning/10 text-warning',
        status === 'Rejected' && 'bg-destructive/10 text-destructive',
        className
      )}
    >
      {status}
    </span>
  );
};
