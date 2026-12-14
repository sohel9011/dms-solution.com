import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { sanitizeImageUrl } from '../types/portfolio';

interface NavLinkItem {
  label: string;
  href: string;
}

interface PublicNavbarProps {
  brandTitle: string;
  logoUrl?: string;
  links: NavLinkItem[];
  onOpenAdmin: () => void;
  isAdminSignedIn: boolean;
}

export function PublicNavbar({
  brandTitle,
  logoUrl,
  links,
  onOpenAdmin,
  isAdminSignedIn,
}: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const safeLogo = sanitizeImageUrl(logoUrl || '');

  const visibleLinks = links.slice(0, 4);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050814]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        >
          {safeLogo ? (
            <img
              src={safeLogo}
              alt={brandTitle}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-md object-cover"
            />
          ) : null}
          <span>{brandTitle || 'DMS Solution'}</span>
        </a>

        {/* Zone 2: 4-5 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {visibleLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-cyan-400"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-cyan-400 cursor-pointer"
          >
            {isAdminSignedIn ? 'Dashboard' : 'Admin'}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            style={{
              background:
                'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
            }}
          >
            Start a Project
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 bg-white/5 text-slate-200 hover:text-white"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#070C1D] px-4 py-4 space-y-2">
          {visibleLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white"
          >
            {isAdminSignedIn ? 'Admin Dashboard' : 'Admin Login'}
          </button>
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center mt-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white"
            style={{
              background:
                'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
            }}
          >
            Start a Project
          </a>
        </div>
      )}
    </header>
  );
}
