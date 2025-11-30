'use client';

import { Menu, Bell, User, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store';
import { useUIStore } from '@/store';
import { LanguageSelector } from '../LanguageSelector';

export function Header() {
  const { user, logout } = useAuthStore();
  const { toggleMobileMenu, toggleSidebar } = useUIStore();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-secondary-200 bg-white shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left section - Menu and Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex items-center justify-center rounded-lg p-2 text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            onClick={toggleMobileMenu}
            className="lg:hidden flex items-center justify-center rounded-lg p-2 text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900 transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="hidden sm:block font-display font-semibold text-lg text-secondary-900">
              Aarogya Connect
            </span>
          </div>
        </div>

        {/* Right section - Language, Notifications and User */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Language Selector */}
          <LanguageSelector />

          {/* Notifications */}
          <button
            className="relative flex items-center justify-center rounded-lg p-2 text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-error-500"></span>
          </button>

          {/* User Menu */}
          <div className="flex items-center gap-3 border-l border-secondary-200 pl-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-secondary-900">
                {user?.firstName || 'Guest'} {user?.lastName || ''}
              </p>
              <p className="text-xs text-secondary-500 capitalize">{user?.role || 'Facilitator'}</p>
            </div>

            <div className="relative group">
              <button
                className="flex items-center justify-center h-9 w-9 rounded-full bg-primary-100 text-primary-700 hover:bg-primary-200 transition-colors"
                aria-label="User menu"
              >
                <User className="h-5 w-5" />
              </button>

              {/* Dropdown Menu */}
              <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white shadow-medium border border-secondary-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="py-1">
                  <a
                    href="/profile"
                    className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50 transition-colors"
                  >
                    Profile Settings
                  </a>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-error-600 hover:bg-error-50 transition-colors flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
