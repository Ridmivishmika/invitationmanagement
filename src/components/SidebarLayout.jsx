'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MailOpen,
  Users,
  CheckSquare,
  Heart,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/invitations', label: 'My Invitations', icon: MailOpen },
  { href: '/guests', label: 'Guest Management', icon: Users },
  { href: '/rsvps', label: 'RSVP Management', icon: CheckSquare },
];

export default function SidebarLayout({ children }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E8A0AE]/30">
      <div className="px-6 py-6 border-b border-[#F8E8EC] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#762D46] to-[#E8A0AE] flex items-center justify-center text-white shadow-sm">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-[#762D46] leading-tight tracking-wide">
              Roshini &amp; Shaveen
            </h1>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#D6B77A] font-semibold mt-0.5">
              Homecoming
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#762D46] hover:bg-[#F8E8EC]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-[#762D46] to-[#8E3A57] text-white shadow-sm'
                  : 'text-[#5B3644] hover:bg-[#F8E8EC]/70 hover:text-[#762D46]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#F8E8EC] bg-[#FFF9F5]/70">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-[#F8E8EC] border border-[#E8A0AE]/50 flex items-center justify-center text-[#762D46] font-serif font-bold">
            {(user?.name || 'R')[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#3B1E28] truncate">
              {user?.name || 'Roshini & Shaveen'}
            </p>
            <p className="text-xs text-[#762D46]/65 truncate">Homecoming Studio</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex petal-bg">
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#3B1E28]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E8A0AE]/30 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl text-[#762D46] hover:bg-[#F8E8EC]"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#762D46] fill-[#E8A0AE]" />
            <span className="font-serif text-lg font-bold text-[#762D46]">Roshini &amp; Shaveen</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
