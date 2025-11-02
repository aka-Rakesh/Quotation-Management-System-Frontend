import { Role } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

const roleLabels: Record<Role, string> = {
  manager: 'Manager',
  sales_rep: 'Sales Rep',
  viewer: 'Viewer'
};

export const RoleSwitcher = () => {
  const { user, switchRole } = useAuthStore();

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 border-[#968f7d] text-[#968f7d] hover:bg-[#968f7d]/10">
          <span className="text-sm">{roleLabels[user.role]}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Switch Role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {(Object.keys(roleLabels) as Role[]).map((role) => (
          <DropdownMenuItem
            key={role}
            onClick={() => switchRole(role)}
            className={user.role === role ? 'bg-accent' : ''}
          >
            {roleLabels[role]}
            {user.role === role && (
              <span className="ml-auto text-xs text-muted-foreground">Current</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
