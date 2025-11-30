import { create } from 'zustand';

interface UIState {
  isSidebarOpen: boolean;
  isMobileMenuOpen: boolean;
  language: string;
  toggleSidebar: () => void;
  toggleMobileMenu: () => void;
  setLanguage: (language: string) => void;
  closeSidebar: () => void;
  openSidebar: () => void;
  closeMobileMenu: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  isMobileMenuOpen: false,
  language: 'en',
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  setLanguage: (language) => set({ language }),
  closeSidebar: () => set({ isSidebarOpen: false }),
  openSidebar: () => set({ isSidebarOpen: true }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
}));
