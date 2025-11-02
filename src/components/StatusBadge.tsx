import { Status } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const statusStyles = {
    Approved: 'bg-[#2e4928] text-white',
    Pending: 'bg-[#6e7f68] text-white',
    Rejected: 'bg-[#969056] text-white',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium',
        statusStyles[status],
        className
      )}
    >
      {status}
    </span>
  );
};
