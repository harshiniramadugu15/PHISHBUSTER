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
  { to: '/advisor', label: 'Advisor', icon: LifeBuoy },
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
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-500/30'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 ring-1 ring-cyan-400/40">
            <ShieldCheck className="h-5 w-5 text-cyan-300" />
          </span>
          <span>
            Phish<span className="text-cyan-400">Buster</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon className="h-4 w-4" />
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
              <span className="max-w-[160px] truncate text-xs text-slate-400" title={user?.email}>
                {user?.user_metadata?.full_name || user?.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="pb-btn-primary !px-4 !py-2 !text-xs">
              Sign in / Save History
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle menu"
          className="inline-flex items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#070b14] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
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

          <div className="mt-4 border-t border-slate-800 pt-4">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs text-slate-400">{user?.email}</span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200"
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
                Sign in / Save History
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
