import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  UsersRound,
  Bell,
  MessageCircle,
  Search,
  Menu,
  LogOut,
  Settings,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthStore } from '@/features/auth/store';
import { useNotificationStore } from '@/features/notifications/store';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onSearchFocus?: () => void;
  onMenuClick?: () => void;
}

export function Header({ onSearchFocus, onMenuClick }: HeaderProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Users, label: 'Friends', path: '/friends' },
    { icon: UsersRound, label: 'Groups', path: '/groups' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b h-14 px-4">
      <div className="flex items-center justify-between h-full max-w-screen-2xl mx-auto">
        {/* Left section - Logo and Search */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">f</span>
            </div>
          </Link>
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search Facebook"
              className="pl-10 w-60 bg-muted rounded-full"
              onFocus={onSearchFocus}
            />
          </div>
          {/* Mobile search button */}
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden rounded-full bg-muted"
            onClick={onSearchFocus}
          >
            <Search className="h-5 w-5" />
          </Button>
        </div>

        {/* Center section - Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center justify-center px-10 py-2 rounded-lg',
                'hover:bg-muted transition-colors',
                'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className="h-6 w-6" />
            </Link>
          ))}
        </nav>

        {/* Right section - Actions and User Menu */}
        <div className="flex items-center gap-1">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden rounded-full"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Messenger */}
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full bg-muted"
            onClick={() => navigate('/messages')}
          >
            <MessageCircle className="h-5 w-5" />
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full bg-muted"
            onClick={() => navigate('/notifications')}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user?.avatar} alt={user?.firstName} />
                  <AvatarFallback>
                    {user?.firstName?.[0]}
                    {user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuItem
                className="p-3 cursor-pointer"
                onClick={() => navigate(`/profile/${user?.id}`)}
              >
                <Avatar className="h-10 w-10 mr-3">
                  <AvatarImage src={user?.avatar} alt={user?.firstName} />
                  <AvatarFallback>
                    {user?.firstName?.[0]}
                    {user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">See your profile</p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="p-3 cursor-pointer"
                onClick={() => navigate(`/profile/${user?.id}`)}
              >
                <User className="h-5 w-5 mr-3" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="p-3 cursor-pointer">
                <Settings className="h-5 w-5 mr-3" />
                Settings & Privacy
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="p-3 cursor-pointer text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="h-5 w-5 mr-3" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

export default Header;
