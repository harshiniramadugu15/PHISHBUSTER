import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquareWarning,
  MailWarning,
  Link2,
  LifeBuoy,
  History,
  ArrowRight,
  Activity,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import RiskBadge from '../components/RiskBadge.jsx';

const TOOLS = [
  {
    to: '/detect/message',
    title: 'Message Detector',
    subtitle: 'SMS, WhatsApp, Telegram & DMs',
    description: 'Detect OTP theft, fake jobs, delivery lures, and urgency traps.',
    icon: MessageSquareWarning,
    color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
  },
  {
    to: '/detect/email',
    title: 'Email Detector',
    subtitle: 'Sender, Subject & Body',
    description: 'Catch spoofed domains, fake invoices, and password reset phishing.',
    icon: MailWarning,
    color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    to: '/detect/url',
    title: 'Link Analyzer',
    subtitle: 'Static Heuristic + AI Check',
    description: 'Inspect suspicious URLs safely without ever visiting them.',
    icon: Link2,
    color: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  },
  {
    to: '/advisor',
    title: 'Safety Advisor',
    subtitle: 'Recovery & Next Steps',
    description: 'Get a calm, prioritized checklist if you already interacted with a scam.',
    icon: LifeBuoy,
    color: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
  },
];

export default function Dashboard() {
  const { isAuthenticated, user } = useAuth();
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);
  const [recentScans, setRecentScans] = useState([]);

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
      setRecentScans([]);
      return;
    }

    api
      .getHistory({ limit: 5 })
      .then((data) => setRecentScans(data.items || []))
      .catch(() => setRecentScans([]));
  }, [isAuthenticated]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + API Health */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Security Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            {isAuthenticated
              ? `Welcome back, ${user?.user_metadata?.full_name || user?.email}. Choose a tool to run a scan.`
              : 'Choose a scanner below to inspect suspicious messages, emails, or links instantly.'}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 px-3.5 py-1.5 text-xs">
          <Activity
            className={`h-3.5 w-3.5 ${
              healthError
                ? 'text-rose-400'
                : health?.services?.gemini === 'configured'
                  ? 'text-emerald-400'
                  : 'text-amber-400'
            }`}
          />
          {healthError ? (
            <span className="text-rose-300">Backend offline</span>
          ) : !health ? (
            <span className="text-slate-400">Checking API status…</span>
          ) : (
            <span className="text-slate-300">
              API Online · Gemini:{' '}
              <strong
                className={
                  health.services?.gemini === 'configured' ? 'text-emerald-300' : 'text-amber-300'
                }
              >
                {health.services?.gemini === 'configured' ? 'Ready' : 'Key Needed'}
              </strong>
            </span>
          )}
        </div>
      </div>

      {/* Config reminder if Gemini key not yet added */}
      {health && health.services?.gemini !== 'configured' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <strong>Setup reminder:</strong> Add a valid <code className="font-mono">GEMINI_API_KEY</code>{' '}
            to <code className="font-mono">server/.env</code> and restart the backend server to enable live AI scans.
          </div>
        </div>
      )}

      {/* Tool Grid */}
      <div className="grid gap-5 sm:grid-cols-2">
        {TOOLS.map(({ to, title, subtitle, description, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="pb-card group flex flex-col justify-between p-6 transition hover:border-cyan-500/40 hover:shadow-glow"
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${color}`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {subtitle}
                </div>
                <h2 className="mt-0.5 text-lg font-semibold text-white group-hover:text-cyan-200">
                  {title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{description}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end text-xs font-semibold text-cyan-300">
              Open {title}
              <ArrowRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <section className="pb-card p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <History className="h-4 w-4 text-cyan-400" />
            Recent Saved Scans
          </h3>
          {isAuthenticated && (
            <Link to="/history" className="text-xs font-medium text-cyan-300 hover:text-cyan-200">
              View all →
            </Link>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-cyan-400" />
              <div>
                <p className="text-sm font-medium text-white">Want to keep a private scan history?</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Sign in with Supabase Auth to automatically save and review your past analyses.
                </p>
              </div>
            </div>
            <Link to="/auth" className="pb-btn-secondary !px-4 !py-2 !text-xs">
              Sign in
            </Link>
          </div>
        ) : recentScans.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No saved scans yet. Run any detector above and your results will appear here.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/80">
            {recentScans.map((scan) => (
              <div
                key={scan.id}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                      {scan.module}
                    </span>
                    <span className="truncate text-sm text-slate-200">{scan.input_preview}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-400">{scan.summary}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <RiskBadge level={scan.risk_level} size="sm" />
                  <span className="text-[11px] text-slate-500">
                    {new Date(scan.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
