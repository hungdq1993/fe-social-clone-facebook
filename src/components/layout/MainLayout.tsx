import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from './Header/Header';
import { LeftSidebar } from './Sidebar/LeftSidebar';
import { RightSidebar } from './Sidebar/RightSidebar';
import { BottomNavigation } from './BottomNavigation';
import { useUIStore } from '@/store/uiStore';
import type { User } from '@/mocks/types';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: React.ReactNode;
  showLeftSidebar?: boolean;
  showRightSidebar?: boolean;
  onlineFriends?: User[];
}

export function MainLayout({
  children,
  showLeftSidebar = true,
  showRightSidebar = true,
  onlineFriends = [],
}: MainLayoutProps) {
  const navigate = useNavigate();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const [isMobile, setIsMobile] = useState(false);

  // Responsive breakpoint detection
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Handle search focus - navigate to search page on mobile
  const handleSearchFocus = () => {
    if (isMobile) {
      navigate('/search');
    }
  };

  // Handle mobile menu click
  const handleMenuClick = () => {
    toggleSidebar();
  };

  // Determine if sidebars should be shown based on screen size and props
  const shouldShowLeftSidebar = showLeftSidebar && !sidebarCollapsed;
  const shouldShowRightSidebar = showRightSidebar;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Fixed Header */}
      <Header onSearchFocus={handleSearchFocus} onMenuClick={handleMenuClick} />

      <div className="pt-14 pb-16 md:pb-0">
        {/* Left Sidebar - Desktop only (lg: 1024px+) */}
        {shouldShowLeftSidebar && (
          <LeftSidebar collapsed={sidebarCollapsed} />
        )}

        {/* Main Content Area */}
        <main
          className={cn(
            'min-h-[calc(100vh-56px)] transition-all duration-300',
            // Desktop (1200px+): Both sidebars
            shouldShowLeftSidebar && 'lg:ml-[280px]',
            shouldShowRightSidebar && 'xl:mr-[280px]',
            // Tablet (768px-1199px): No sidebars, centered content
            // Mobile (<768px): Full width, bottom navigation
          )}
        >
          <div className="max-w-2xl mx-auto px-4 py-4 md:py-6">
            {children}
          </div>
        </main>

        {/* Right Sidebar - Desktop only (xl: 1280px+) */}
        {shouldShowRightSidebar && (
          <RightSidebar onlineFriends={onlineFriends} />
        )}
      </div>

      {/* Bottom Navigation - Mobile only (<768px) */}
      <BottomNavigation />
    </div>
  );
}

export default MainLayout;
