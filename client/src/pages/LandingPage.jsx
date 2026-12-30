import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  MessageSquareWarning,
  MailWarning,
  Link2,
  LifeBuoy,
  ArrowRight,
  Lock,
  EyeOff,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

const MODULES = [
  {
    to: '/detect/message',
    title: 'Message Scam Detector',
    description:
      'Check suspicious SMS, WhatsApp, or DM texts for OTP traps, fake job offers, and urgent pressure tactics.',
    icon: MessageSquareWarning,
    accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
  },
  {
    to: '/detect/email',
    title: 'Email Phishing Detector',
    description:
      'Spot spoofed sender addresses, fake invoices, password reset scams, and disguised social engineering.',
    icon: MailWarning,
    accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    to: '/detect/url',
    title: 'Suspicious Link Analyzer',
    description:
      'Inspect URLs statically for lookalike domains, IP hosts, risky TLDs, and redirects — without ever opening them.',
    icon: Link2,
    accent: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  },
  {
    to: '/advisor',
    title: 'Safety Advisor',
    description:
      'Already clicked a link or shared info? Get a calm, ordered checklist of what to do right now.',
    icon: LifeBuoy,
    accent: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
  },
];

const TRUST_POINTS = [
  {
    icon: EyeOff,
    title: 'Zero Live Link Fetching',
    text: 'Submitted URLs are inspected purely as text strings — our server never visits or triggers them.',
  },
  {
    icon: Lock,
    title: 'Private RLS History',
    text: 'Signed-in scan logs are isolated per user via PostgreSQL Row Level Security in Supabase.',
  },
  {
    icon: Sparkles,
    title: 'Plain-English AI',
    text: 'Powered by Google Gemini to turn confusing security jargon into clear, actionable advice.',
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-200">
          <ShieldCheck className="h-4 w-4 text-cyan-300" />
          AI Security, Privacy &amp; Trust Assistant
        </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Spot scams before they{' '}
          <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            hook you.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Paste a suspicious SMS, WhatsApp message, email, or link. PhishBuster highlights the red
          flags in plain English and tells you exactly what to do next.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/dashboard" className="pb-btn-primary w-full px-7 py-3 text-sm sm:w-auto">
            Launch Scanner Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/detect/message" className="pb-btn-secondary w-full px-7 py-3 text-sm sm:w-auto">
            Try Message Detector
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Works instantly as a guest
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Built for students, parents &amp; everyday users
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Never clicks risky links
          </span>
        </div>
      </section>

      {/* 4 Core Modules */}
      <section className="mt-20">
        <div className="mb-8 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Four tools. One calm safety hub.
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Choose what you received — or ask the advisor what to do after a mistake.
            </p>
          </div>
          <Link to="/auth" className="text-xs font-medium text-cyan-300 hover:text-cyan-200">
            Create an account to save scan history →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ to, title, description, icon: Icon, accent }) => (
            <Link
              key={to}
              to={to}
              className="pb-card group flex flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:border-cyan-500/40 hover:shadow-glow"
            >
              <div>
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-white group-hover:text-cyan-200">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
                Open tool
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Security Guarantees */}
      <section className="mt-16 grid gap-5 md:grid-cols-3">
        {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6">
            <Icon className="h-5 w-5 text-cyan-400" />
            <h3 className="mt-3 text-sm font-semibold text-white">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
