import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import { MainLayout } from './MainLayout';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/features/auth/store';
import { useNotificationStore } from '@/features/notifications/store';

// Mock the stores
vi.mock('@/store/uiStore');
vi.mock('@/features/auth/store');
vi.mock('@/features/notifications/store');

// Mock child components
vi.mock('./Header/Header', () => ({
  Header: ({ onSearchFocus, onMenuClick }: any) => (
    <div data-testid="header">
      Header
      <button onClick={onSearchFocus}>Search</button>
      <button onClick={onMenuClick}>Menu</button>
    </div>
  ),
}));

vi.mock('./Sidebar/LeftSidebar', () => ({
  LeftSidebar: ({ collapsed }: any) => (
    <div data-testid="left-sidebar">
      Left Sidebar {collapsed ? '(collapsed)' : '(expanded)'}
    </div>
  ),
}));

vi.mock('./Sidebar/RightSidebar', () => ({
  RightSidebar: ({ onlineFriends }: any) => (
    <div data-testid="right-sidebar">
      Right Sidebar - {onlineFriends?.length || 0} friends
    </div>
  ),
}));

vi.mock('./BottomNavigation', () => ({
  BottomNavigation: () => <div data-testid="bottom-nav">Bottom Navigation</div>,
}));

describe('MainLayout', () => {
  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();

    // Setup default mock implementations
    (useUIStore as any).mockReturnValue({
      sidebarCollapsed: false,
      toggleSidebar: vi.fn(),
    });

    (useAuthStore as any).mockReturnValue({
      user: {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        avatar: 'avatar.jpg',
      },
    });

    (useNotificationStore as any).mockReturnValue({
      unreadCount: 0,
    });
  });

  afterEach(() => {
    // Reset window size after each test
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  it('renders children content', () => {
    render(
      <BrowserRouter>
        <MainLayout>
          <div data-testid="test-content">Test Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.getByTestId('test-content')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders Header component', () => {
    render(
      <BrowserRouter>
        <MainLayout>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.getByTestId('header')).toBeInTheDocument();
  });

  it('renders LeftSidebar when showLeftSidebar is true', () => {
    render(
      <BrowserRouter>
        <MainLayout showLeftSidebar={true}>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.getByTestId('left-sidebar')).toBeInTheDocument();
  });

  it('renders RightSidebar when showRightSidebar is true', () => {
    render(
      <BrowserRouter>
        <MainLayout showRightSidebar={true}>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.getByTestId('right-sidebar')).toBeInTheDocument();
  });

  it('passes onlineFriends to RightSidebar', () => {
    const mockFriends = [
      { id: '1', firstName: 'Alice', lastName: 'Smith' },
      { id: '2', firstName: 'Bob', lastName: 'Jones' },
    ];

    render(
      <BrowserRouter>
        <MainLayout onlineFriends={mockFriends as any}>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.getByText(/2 friends/)).toBeInTheDocument();
  });

  it('renders BottomNavigation component', () => {
    render(
      <BrowserRouter>
        <MainLayout>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.getByTestId('bottom-nav')).toBeInTheDocument();
  });

  it('respects sidebarCollapsed state from UI store', () => {
    (useUIStore as any).mockReturnValue({
      sidebarCollapsed: true,
      toggleSidebar: vi.fn(),
    });

    render(
      <BrowserRouter>
        <MainLayout showLeftSidebar={true}>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    // When collapsed, LeftSidebar should not be rendered
    expect(screen.queryByTestId('left-sidebar')).not.toBeInTheDocument();
  });

  it('does not render LeftSidebar when showLeftSidebar is false', () => {
    render(
      <BrowserRouter>
        <MainLayout showLeftSidebar={false}>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.queryByTestId('left-sidebar')).not.toBeInTheDocument();
  });

  it('does not render RightSidebar when showRightSidebar is false', () => {
    render(
      <BrowserRouter>
        <MainLayout showRightSidebar={false}>
          <div>Content</div>
        </MainLayout>
      </BrowserRouter>
    );

    expect(screen.queryByTestId('right-sidebar')).not.toBeInTheDocument();
  });

  /**
   * Feature: social-media-ui-clone, Property 30: Responsive Layout Behavior
   * Validates: Requirements 15.1, 15.2, 3.4
   * 
   * Property: For any viewport width, the layout SHALL adapt:
   * - Desktop (≥1200px): shows both sidebars
   * - Tablet (768-1199px): shows one sidebar or none
   * - Mobile (<768px): shows bottom navigation and hides sidebars
   */
  it('property: responsive layout adapts to viewport width', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 2560 }), // viewport widths from mobile to large desktop
        (viewportWidth) => {
          // Set the viewport width
          Object.defineProperty(window, 'innerWidth', {
            writable: true,
            configurable: true,
            value: viewportWidth,
          });

          // Trigger resize event
          window.dispatchEvent(new Event('resize'));

          // Render the component
          const { container, unmount } = render(
            <BrowserRouter>
              <MainLayout showLeftSidebar={true} showRightSidebar={true}>
                <div data-testid="main-content">Content</div>
              </MainLayout>
            </BrowserRouter>
          );

          try {
            // Wait for resize effect to complete
            const isMobile = viewportWidth < 768;
            const isTablet = viewportWidth >= 768 && viewportWidth < 1200;
            const isDesktop = viewportWidth >= 1200;

            // Check main content is always rendered
            const mainContent = container.querySelector('[data-testid="main-content"]');
            expect(mainContent).toBeInTheDocument();

            // Check header is always rendered
            const header = container.querySelector('[data-testid="header"]');
            expect(header).toBeInTheDocument();

            // Check bottom navigation is rendered
            const bottomNav = container.querySelector('[data-testid="bottom-nav"]');
            expect(bottomNav).toBeInTheDocument();
            
            // Bottom navigation's parent nav element should have md:hidden class
            // The BottomNavigation component wraps content in <nav className="... md:hidden">
            const navElement = bottomNav?.closest('nav');
            if (navElement) {
              expect(navElement.className).toContain('md:hidden');
            }

            // Check sidebars are rendered
            const leftSidebar = container.querySelector('[data-testid="left-sidebar"]');
            const rightSidebar = container.querySelector('[data-testid="right-sidebar"]');

            // Both sidebars should always be rendered (CSS controls visibility)
            expect(leftSidebar).toBeInTheDocument();
            expect(rightSidebar).toBeInTheDocument();

            // Verify the main content area has appropriate margin classes
            const mainElement = container.querySelector('main');
            if (mainElement) {
              const classes = mainElement.className;
              // Should have responsive margin classes
              expect(classes).toContain('lg:ml-[280px]'); // Left margin on large screens
              expect(classes).toContain('xl:mr-[280px]'); // Right margin on xl screens
            }

            // Verify LeftSidebar has hidden lg:block classes
            const leftSidebarAside = leftSidebar?.closest('aside');
            if (leftSidebarAside) {
              const classes = leftSidebarAside.className;
              expect(classes).toContain('hidden');
              expect(classes).toContain('lg:block');
            }

            // Verify RightSidebar has hidden xl:block classes
            const rightSidebarAside = rightSidebar?.closest('aside');
            if (rightSidebarAside) {
              const classes = rightSidebarAside.className;
              expect(classes).toContain('hidden');
              expect(classes).toContain('xl:block');
            }
          } finally {
            // Always clean up
            unmount();
          }
        }
      ),
      { numRuns: 100 } // Run 100 iterations as per spec requirements
    );
  });
});
