import { useAuthStore } from '@/store/authStore';
import { UserAvatar } from './UserAvatar';
import { RoleSwitcher } from './RoleSwitcher';
import { Button } from './ui/button';
import { LogOut, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Header = () => {
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate('/signin');
  };

  return (
    <header className="border-b bg-[#f4f2ed] border-[#f4f2ed]">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-[#2e4928]" />
          <h1 className="text-xl font-semibold text-[#2e4928]">Quotation Manager</h1>
        </div>
        
        {user && (
          <div className="flex items-center gap-4">
            <RoleSwitcher />
            
            <div className="flex items-center gap-3">
              <UserAvatar name={user.name} />
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
