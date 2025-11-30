'use client';

import { Home, UserPlus, Calendar, Users, Video, FileText, Settings, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const facilitatorNavItems: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Register Patient', href: '/register', icon: UserPlus },
  { name: 'Appointments', href: '/appointments', icon: Calendar },
  { name: 'Patients', href: '/patients', icon: Users },
  { name: 'Consultations', href: '/consultations', icon: Video },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isSidebarOpen } = useUIStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 flex-col border-r border-secondary-200 bg-white transition-transform duration-300 ease-in-out z-30',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {facilitatorNavItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-secondary-700 hover:bg-secondary-50 hover:text-secondary-900'
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-secondary-200 p-4">
          <div className="rounded-lg bg-success-50 p-3">
            <p className="text-xs font-medium text-success-900">Quick Help</p>
            <p className="mt-1 text-xs text-success-700">
              Need assistance? Contact support anytime
            </p>
            <button className="mt-2 w-full rounded-md bg-success-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-success-700 transition-colors">
              Get Help
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <MobileSidebar navItems={facilitatorNavItems} />
    </>
  );
}

function MobileSidebar({ navItems }: { navItems: NavItem[] }) {
  const pathname = usePathname();
  const { isMobileMenuOpen, closeMobileMenu } = useUIStore();

  if (!isMobileMenuOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-secondary-900/50 lg:hidden animate-fade-in"
        onClick={closeMobileMenu}
      />

      {/* Mobile Sidebar */}
      <aside className="fixed left-0 top-0 z-50 h-full w-64 bg-white shadow-medium lg:hidden animate-slide-in">
        <div className="flex h-16 items-center justify-between border-b border-secondary-200 px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="font-display font-semibold text-lg text-secondary-900">
              Facilitator Portal
            </span>
          </div>
          <button
            onClick={closeMobileMenu}
            className="flex items-center justify-center rounded-lg p-2 text-secondary-600 hover:bg-secondary-100 transition-colors"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={closeMobileMenu}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-secondary-700 hover:bg-secondary-50 hover:text-secondary-900'
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
