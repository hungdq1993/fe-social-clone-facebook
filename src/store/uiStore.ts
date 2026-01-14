import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

export interface UIState {
  theme: Theme;
  sidebarCollapsed: boolean;
  createPostModalOpen: boolean;
  storyViewerOpen: boolean;
  activeStoryIndex: number;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openCreatePostModal: () => void;
  closeCreatePostModal: () => void;
  openStoryViewer: (index: number) => void;
  closeStoryViewer: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      createPostModalOpen: false,
      storyViewerOpen: false,
      activeStoryIndex: 0,

      toggleTheme: () => {
        set((state) => {
          const newTheme = state.theme === 'light' ? 'dark' : 'light';
          // Update document class for Tailwind dark mode
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', newTheme === 'dark');
          }
          return { theme: newTheme };
        });
      },

      setTheme: (theme: Theme) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark');
        }
      },

      toggleSidebar: () => {
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
      },

      setSidebarCollapsed: (collapsed: boolean) => {
        set({ sidebarCollapsed: collapsed });
      },

      openCreatePostModal: () => {
        set({ createPostModalOpen: true });
      },

      closeCreatePostModal: () => {
        set({ createPostModalOpen: false });
      },

      openStoryViewer: (index: number) => {
        set({ storyViewerOpen: true, activeStoryIndex: index });
      },

      closeStoryViewer: () => {
        set({ storyViewerOpen: false, activeStoryIndex: 0 });
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      onRehydrateStorage: () => (state) => {
        // Apply theme on rehydration
        if (state && typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', state.theme === 'dark');
        }
      },
    }
  )
);

export default useUIStore;
