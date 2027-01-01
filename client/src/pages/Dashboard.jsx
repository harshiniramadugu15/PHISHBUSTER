import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquareWarning,
  MailWarning,
  Link2,
  LifeBuoy,
  History,
  Activity,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  ScanLine,
  Database,
  ArrowRight,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import ThreatRadar from '../components/ThreatRadar.jsx';

const SIDEBAR_TOOLS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, active: true },
  { to: '/detect/message', label: 'Check Messages', icon: MessageSquareWarning },
  { to: '/detect/email', label: 'Inspect Emails', icon: MailWarning },
  { to: '/detect/url', label: 'Link Checker', icon: Link2 },
  { to: '/advisor', label: 'Scam Adviser', icon: LifeBuoy },
  { to: '/history', label: 'Scan History', icon: History, requiresAuth: true },
];

export default function Dashboard() {
  const { isAuthenticated, user } = useAuth();
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);
  const [scans, setScans] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    api
      .health()
      .then((data) => {
        setHealth(data);
        setHealthError(false);
      })
      .catch(() => setHealthError(true));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setScans([]);
      return;
    }

    setLoadingHistory(true);
    api
      .getHistory({ limit: 100 })
      .then((data) => setScans(data.items || []))
      .catch(() => setScans([]))
      .finally(() => setLoadingHistory(false));
  }, [isAuthenticated]);

  // Strictly real saved history data — zero fabricated stats
  const stats = useMemo(() => {
    if (!isAuthenticated) return null;
    const total = scans.length;
    const safe = scans.filter((s) => s.risk_level === 'LOW').length;
    const suspicious = scans.filter((s) => s.risk_level === 'MEDIUM').length;
    const highRisk = scans.filter((s) => s.risk_level === 'HIGH').length;
    return { total, safe, suspicious, highRisk };
  }, [isAuthenticated, scans]);

  const recentScans = scans.slice(0, 6);
  const systemOnline = !healthError && health?.status === 'ok';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Responsive Security Tools Sidebar */}
        <aside className="pb-card flex flex-col justify-between p-4 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
          <div>
            <div className="mb-3 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A1A1AA]">
              Security Tools
            </div>
            <nav
              aria-label="Security tools sidebar"
              className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {SIDEBAR_TOOLS.map(({ to, label, icon: Icon, active, requiresAuth }) => {
                if (requiresAuth && !isAuthenticated) return null;
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-[#F59E0B] to-[#FFC857] font-semibold text-[#111315] shadow-[0_0_24px_-8px_rgba(245,158,11,0.75)]'
                        : 'text-[#D9DEE5]/85 hover:bg-[#1B1F23] hover:text-[#FFC857]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="whitespace-nowrap">{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 hidden border-t border-white/10 pt-4 lg:block">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider ${
                systemOnline
                  ? 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]'
                  : healthError
                    ? 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#FCA5A5]'
                    : 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#FFC857]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  systemOnline
                    ? 'animate-pulse bg-[#22C55E]'
                    : healthError
                      ? 'bg-[#EF4444]'
                      : 'animate-pulse bg-[#FFC857]'
                }`}
              />
              {systemOnline ? 'System Online' : healthError ? 'API Offline' : 'Connecting…'}
            </div>
          </div>
        </aside>

        {/* Main Command Area */}
        <div className="min-w-0 space-y-6">
          {/* Header + Live API Status */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F59E0B]">
                Overview // Live Threat Intel
              </p>
              <h1 className="metallic-text mt-1 font-cyber text-2xl font-bold tracking-wide sm:text-3xl">
                COMMAND DASHBOARD
              </h1>
              <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
                {isAuthenticated
                  ? `Welcome back, ${user?.user_metadata?.full_name || user?.email}. Live history is synced from Supabase.`
                  : 'Welcome to PhishBuster. Choose a security tool to scan threats instantly.'}
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9DEE5]/15 bg-[#1B1F23]/85 px-4 py-2 text-xs backdrop-blur-md">
              <Activity
                className={`h-3.5 w-3.5 ${
                  healthError
                    ? 'text-[#EF4444]'
                    : health?.services?.gemini === 'configured'
                      ? 'text-[#22C55E]'
                      : 'text-[#F59E0B]'
                }`}
              />
              {healthError ? (
                <span className="text-[#FCA5A5]">API: Offline</span>
              ) : !health ? (
                <span className="text-[#A1A1AA]">API: Checking…</span>
              ) : (
                <span className="font-mono text-[11px] text-[#D9DEE5]">
                  API: <strong className="text-[#22C55E]">LIVE</strong> · AI:{' '}
                  <strong
                    className={
                      health.services?.gemini === 'configured' ? 'text-[#FFC857]' : 'text-[#EF4444]'
                    }
                  >
                    {health.services?.gemini === 'configured' ? 'READY' : 'KEY NEEDED'}
                  </strong>
                </span>
              )}
            </div>
          </div>

          {health && health.services?.gemini !== 'configured' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 text-xs text-[#FEF3C7]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC857]" />
              <div>
                <strong>Setup reminder:</strong> Add a valid{' '}
                <code className="font-mono">GEMINI_API_KEY</code> in{' '}
                <code className="font-mono">server/.env</code> and restart the backend to enable
                live AI scans.
              </div>
            </div>
          )}

          {/* 4 Glassmorphism KPI Cards (strictly real data) */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="pb-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#D9DEE5]">Total Scans</span>
                <ScanLine className="h-4 w-4 text-[#D9DEE5]" />
              </div>
              <div className="metallic-text mt-2 font-cyber text-3xl font-bold">
                {isAuthenticated ? (loadingHistory ? '…' : stats.total) : '—'}
              </div>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">
                {isAuthenticated ? 'Saved in your history' : 'Sign in to track'}
              </p>
            </div>

            <div className="pb-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#D9DEE5]">Safe</span>
                <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
              </div>
              <div className="mt-2 font-cyber text-3xl font-bold text-[#22C55E]">
                {isAuthenticated ? (loadingHistory ? '…' : stats.safe) : '—'}
              </div>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">
                {isAuthenticated ? 'LOW risk detections' : 'No fabricated stats'}
              </p>
            </div>

            <div className="pb-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#D9DEE5]">Suspicious / High</span>
                <div className="flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                  <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                </div>
              </div>
              <div className="mt-2 font-cyber text-3xl font-bold">
                {isAuthenticated ? (
                  loadingHistory ? (
                    <span className="text-[#D9DEE5]">…</span>
                  ) : (
                    <>
                      <span className="text-[#F59E0B]">{stats.suspicious}</span>
                      <span className="mx-1.5 text-xl text-[#A1A1AA]">/</span>
                      <span className="text-[#EF4444]">{stats.highRisk}</span>
                    </>
                  )
                ) : (
                  <span className="text-[#D9DEE5]">—</span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">
                {isAuthenticated ? 'MEDIUM / HIGH alerts' : 'Sign in to view alerts'}
              </p>
            </div>

            <div className="pb-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#D9DEE5]">Database Status</span>
                <Database className="h-4 w-4 text-[#A855F7]" />
              </div>
              <div className="mt-2 font-display text-xl font-bold text-[#FFFFFF]">
                {health?.services?.supabase === 'configured'
                  ? 'Connected'
                  : healthError
                    ? 'Offline'
                    : 'Checking…'}
              </div>
              <p className="mt-1 truncate font-mono text-[11px] text-[#A1A1AA]">
                {health?.services?.model ? health.services.model : 'Supabase RLS active'}
              </p>
            </div>
          </section>

          {/* Middle Grid: Threat Radar + Recent Scan Activity */}
          <section className="grid gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <ThreatRadar scans={scans} isAuthenticated={isAuthenticated} />
            </div>

            <div className="pb-card flex flex-col p-6 xl:col-span-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#FFFFFF]">
                  <History className="h-4 w-4 text-[#F59E0B]" />
                  Recent Scan Activity
                </h3>
                {isAuthenticated && (
                  <Link
                    to="/history"
                    className="rounded-lg border border-[#D9DEE5]/20 bg-[#1B1F23] px-3 py-1 text-[11px] font-medium text-[#D9DEE5] transition hover:border-[#F59E0B]/50 hover:text-[#FFC857]"
                  >
                    View All Scans
                  </Link>
                )}
              </div>

              {!isAuthenticated ? (
                <div className="mt-5 flex flex-1 flex-col items-start justify-center gap-4 rounded-xl border border-[#F59E0B]/20 bg-[#111315]/75 p-6">
                  <ShieldCheck className="h-7 w-7 text-[#FFC857]" />
                  <div>
                    <p className="font-display text-sm font-semibold text-[#FFFFFF]">
                      Unlock your live command history
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      Sign in with Supabase Auth to persist every scan privately under Row Level
                      Security and plot detections directly on the Threat Radar.
                    </p>
                  </div>
                  <Link to="/auth" className="pb-btn-primary !px-4 !py-2 !text-xs">
                    Sign in to PhishBuster
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : recentScans.length === 0 ? (
                <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#111315]/65 p-8 text-center">
                  <p className="font-display text-sm font-medium text-[#D9DEE5]">
                    No saved scans yet.
                  </p>
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    Run any tool in the sidebar to see live entries here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[460px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        <th className="pb-2.5 font-medium">Target</th>
                        <th className="pb-2.5 font-medium">Vector</th>
                        <th className="pb-2.5 font-medium">Status</th>
                        <th className="pb-2.5 text-right font-medium">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {recentScans.map((scan) => (
                        <tr key={scan.id} className="transition hover:bg-white/[0.03]">
                          <td className="max-w-[210px] truncate py-3 pr-3 font-mono text-[#FFFFFF]">
                            {scan.input_preview}
                          </td>
                          <td className="py-3 pr-3 capitalize text-[#D9DEE5]">{scan.module}</td>
                          <td className="py-3 pr-3">
                            <RiskBadge level={scan.risk_level} size="sm" />
                          </td>
                          <td className="py-3 text-right font-mono text-[#D9DEE5]">
                            {typeof scan.risk_score === 'number'
                              ? `${String(scan.risk_score).padStart(2, '0')}/100`
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
