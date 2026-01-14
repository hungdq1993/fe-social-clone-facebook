import { Link } from 'react-router-dom';
import {
  Users,
  UsersRound,
  Bookmark,
  Clock,
  Calendar,
  Gamepad2,
  ShoppingBag,
  Heart,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuthStore } from '@/features/auth/store';
import { cn } from '@/lib/utils';

interface LeftSidebarProps {
  collapsed?: boolean;
}

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

const mainMenuItems: MenuItem[] = [
  { icon: Users, label: 'Friends', path: '/friends' },
  { icon: UsersRound, label: 'Groups', path: '/groups' },
  { icon: Bookmark, label: 'Saved', path: '/saved' },
  { icon: Clock, label: 'Memories', path: '/memories' },
];

const shortcutItems: MenuItem[] = [
  { icon: Calendar, label: 'Events', path: '/events' },
  { icon: Gamepad2, label: 'Gaming', path: '/gaming' },
  { icon: ShoppingBag, label: 'Marketplace', path: '/marketplace' },
  { icon: Heart, label: 'Fundraisers', path: '/fundraisers' },
];

export function LeftSidebar({ collapsed = false }: LeftSidebarProps) {
  const { user } = useAuthStore();
  const [showMore, setShowMore] = useState(false);

  if (collapsed) {
    return null;
  }

  return (
    <aside className="fixed left-0 top-14 w-[280px] h-[calc(100vh-56px)] hidden lg:block">
      <ScrollArea className="h-full py-2 px-2">
        {/* User Profile Link */}
        <Link
          to={`/profile/${user?.id}`}
          className={cn(
            'flex items-center gap-3 p-2 rounded-lg',
            'hover:bg-muted transition-colors'
          )}
        >
          <Avatar className="h-9 w-9">
            <AvatarImage src={user?.avatar} alt={user?.firstName} />
            <AvatarFallback>
              {user?.firstName?.[0]}
              {user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">
            {user?.firstName} {user?.lastName}
          </span>
        </Link>

        {/* Main Menu Items */}
        <nav className="mt-2">
          {mainMenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 p-2 rounded-lg',
                'hover:bg-muted transition-colors'
              )}
            >
              <div className="w-9 h-9 flex items-center justify-center">
                <item.icon className="h-6 w-6 text-primary" />
              </div>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}

          {/* Expandable Shortcuts */}
          {showMore &&
            shortcutItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 p-2 rounded-lg',
                  'hover:bg-muted transition-colors'
                )}
              >
                <div className="w-9 h-9 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}

          {/* See More/Less Button */}
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 p-2 h-auto font-medium"
            onClick={() => setShowMore(!showMore)}
          >
            <div className="w-9 h-9 flex items-center justify-center bg-muted rounded-full">
              {showMore ? (
                <ChevronUp className="h-5 w-5" />
              ) : (
                <ChevronDown className="h-5 w-5" />
              )}
            </div>
            {showMore ? 'See Less' : 'See More'}
          </Button>
        </nav>

        {/* Shortcuts Section */}
        <div className="mt-4 pt-4 border-t">
          <h3 className="px-2 text-muted-foreground font-semibold text-sm mb-2">
            Your Shortcuts
          </h3>
          <p className="px-2 text-sm text-muted-foreground">
            No shortcuts yet. Join groups or follow pages to see them here.
          </p>
        </div>

        {/* Footer Links */}
        <div className="mt-4 px-2 text-xs text-muted-foreground">
          <p>Privacy · Terms · Advertising · Ad Choices · Cookies · More · Meta © 2024</p>
        </div>
      </ScrollArea>
    </aside>
  );
}

export default LeftSidebar;
