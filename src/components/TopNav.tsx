import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { NavSection } from '../types/network';

interface TopNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  user: User | null;
  isAdmin: boolean;
  onOpenAuthModal: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'configurator', label: 'Configurator' },
  { id: 'sizing', label: 'Sizing Engine' },
  { id: 'brands', label: 'Brands Matrix' },
  { id: 'topologies', label: 'My Topologies' },
  { id: 'admin', label: 'Admin' },
];

export function TopNav({
  activeSection,
  onSelectSection,
  user,
  isAdmin,
  onOpenAuthModal,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter((item) => item.id !== 'admin' || isAdmin);

  const handleNavClick = (section: NavSection) => {
    if (section === 'admin' && !isAdmin) return;
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single text element Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('configurator')}
          className="font-display text-base font-bold tracking-tight text-green-900 hover:text-green-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 rounded"
        >
          NetForge Config
        </button>

        {/* Zone 2: Clean single-line text navigation links (Admin shown exclusively to owner) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {visibleNavItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-4 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:text-green-700 ${
                  isActive
                    ? 'text-green-800 font-semibold'
                    : 'text-[#4B6355] hover:text-[#102318]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-green-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary account action + mobile drawer trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
              user
                ? 'border border-green-900/20 bg-green-50 text-green-900 hover:bg-green-100'
                : 'bg-green-700 text-white hover:bg-green-800'
            }`}
          >
            {user
              ? `${(user.displayName || user.email?.split('@')[0] || 'Account').slice(0, 18)}${isAdmin ? ' (Admin)' : ''}`
              : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-emerald-950/15 bg-white text-[#294335] hover:bg-green-50 hover:text-green-900"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-emerald-950/10 bg-white px-4 py-2 space-y-1 shadow-sm"
        >
          {visibleNavItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-green-50 text-green-800 font-semibold'
                    : 'text-[#3D5748] hover:bg-[#F3F8F4] hover:text-[#102318]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
