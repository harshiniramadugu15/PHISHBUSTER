import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Menu,
  X,
  LogOut,
  History,
  LayoutDashboard,
  MessageSquareWarning,
  MailWarning,
  Link2,
  LifeBuoy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/detect/message', label: 'Messages', icon: MessageSquareWarning },
  { to: '/detect/email', label: 'Emails', icon: MailWarning },
  { to: '/detect/url', label: 'Links', icon: Link2 },
  { to: '/advisor', label: 'Adviser', icon: LifeBuoy },
];

export default function Navbar() {
  const { user, isAuthenticated, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
      setMobileOpen(false);
      navigate('/');
    } catch {
      // Ignore transient sign-out error
    }
  }

  const linkClass = ({ isActive }) =>
    `group relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#F59E0B]/15 text-[#FFC857] ring-1 ring-inset ring-[#F59E0B]/45 shadow-[0_0_22px_-10px_rgba(245,158,11,0.7)]'
        : 'text-[#A1A1AA] hover:bg-[#22272D]/80 hover:text-[#FFFFFF]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9DEE5]/10 bg-[#111315]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-2.5"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#F59E0B]/45 bg-gradient-to-br from-[#F59E0B]/20 via-[#22272D] to-[#111315] shadow-[0_0_22px_-8px_rgba(245,158,11,0.65)] transition group-hover:scale-105">
            <ShieldCheck className="h-5 w-5 text-[#FFC857]" />
          </span>
          <div className="leading-none">
            <span className="font-cyber text-base font-bold tracking-wider text-[#FFFFFF]">
              PHISH<span className="text-[#F59E0B]">BUSTER</span>
            </span>
            <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.22em] text-[#D9DEE5]/70 sm:block">
              Titanium Security
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon className="h-4 w-4 transition group-hover:text-[#FFC857]" />
              {label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/history" className={linkClass}>
              <History className="h-4 w-4" />
              History
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <span
                className="max-w-[160px] truncate text-xs text-[#D9DEE5]/80"
                title={user?.email}
              >
                {user?.user_metadata?.full_name || user?.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9DEE5]/20 bg-[#22272D]/80 px-3 py-1.5 text-xs font-medium text-[#D9DEE5] transition hover:border-[#F59E0B]/50 hover:text-[#FFFFFF]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="pb-btn-primary !px-4 !py-2 !text-xs">
              Sign in
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-xl border border-[#D9DEE5]/20 bg-[#22272D]/70 p-2 text-[#D9DEE5] transition hover:border-[#F59E0B]/50 hover:text-[#FFFFFF] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#D9DEE5]/10 bg-[#1B1F23]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <NavLink
                to="/history"
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                <History className="h-4 w-4" />
                History
              </NavLink>
            )}
          </nav>

          <div className="mt-4 border-t border-[#D9DEE5]/10 pt-4">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs text-[#A1A1AA]">{user?.email}</span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9DEE5]/20 px-3 py-1.5 text-xs font-medium text-[#FFFFFF]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="pb-btn-primary w-full"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
