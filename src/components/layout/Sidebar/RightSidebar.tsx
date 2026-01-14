import { Link } from 'react-router-dom';
import { Search, MoreHorizontal, Video, Edit } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { User } from '@/mocks/types';
import { cn } from '@/lib/utils';

interface RightSidebarProps {
  onlineFriends?: User[];
}

export function RightSidebar({ onlineFriends = [] }: RightSidebarProps) {
  return (
    <aside className="fixed right-0 top-14 w-[280px] h-[calc(100vh-56px)] hidden xl:block">
      <ScrollArea className="h-full py-2 px-2">
        {/* Sponsored Section */}
        <div className="mb-4">
          <h3 className="px-2 text-muted-foreground font-semibold text-sm mb-2">
            Sponsored
          </h3>
          <div className="space-y-3">
            <div className="flex gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer">
              <div className="w-32 h-32 bg-muted rounded-lg flex items-center justify-center">
                <span className="text-muted-foreground text-xs">Ad</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Sponsored Content</p>
                <p className="text-xs text-muted-foreground">example.com</p>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-4" />

        {/* Contacts Section */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-muted-foreground font-semibold text-sm">
              Contacts
            </h3>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                <Video className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                <Search className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search Contacts */}
          <div className="px-2 mb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search contacts"
                className="pl-10 h-9 bg-muted rounded-full"
              />
            </div>
          </div>

          {/* Online Friends List */}
          <div className="space-y-1">
            {onlineFriends.length > 0 ? (
              onlineFriends.map((friend) => (
                <Link
                  key={friend.id}
                  to={`/messages?user=${friend.id}`}
                  className={cn(
                    'flex items-center gap-3 p-2 rounded-lg',
                    'hover:bg-muted transition-colors'
                  )}
                >
                  <div className="relative">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={friend.avatar} alt={friend.firstName} />
                      <AvatarFallback>
                        {friend.firstName?.[0]}
                        {friend.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    {/* Online indicator */}
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                  </div>
                  <span className="font-medium text-sm">
                    {friend.firstName} {friend.lastName}
                  </span>
                </Link>
              ))
            ) : (
              <p className="px-2 text-sm text-muted-foreground">
                No friends online
              </p>
            )}
          </div>
        </div>

        <Separator className="my-4" />

        {/* Group Conversations */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-muted-foreground font-semibold text-sm">
              Group Conversations
            </h3>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <Edit className="h-4 w-4" />
            </Button>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 p-2 h-auto font-medium"
          >
            <div className="w-9 h-9 flex items-center justify-center bg-muted rounded-full">
              <span className="text-lg">+</span>
            </div>
            Create New Group
          </Button>
        </div>
      </ScrollArea>
    </aside>
  );
}

export default RightSidebar;
