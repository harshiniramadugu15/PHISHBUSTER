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
  Radar,
} from 'lucide-react';
import HeroShield3D from '../components/HeroShield3D.jsx';

const MODULES = [
  {
    to: '/detect/message',
    title: 'SMS & Chat Detection',
    description:
      'Analyze suspicious SMS, WhatsApp, Telegram, or DMs for OTP traps, fake jobs, and urgency lures.',
    icon: MessageSquareWarning,
    iconStyle: 'text-[#FFC857] bg-[#F59E0B]/15 border-[#F59E0B]/40',
  },
  {
    to: '/detect/email',
    title: 'Email Inspection',
    description:
      'Inspect sender addresses, subject lines, and email bodies to expose spoofed domains and phishing.',
    icon: MailWarning,
    iconStyle: 'text-[#22C55E] bg-[#22C55E]/15 border-[#22C55E]/40',
  },
  {
    to: '/detect/url',
    title: 'Link Safety Checker',
    description:
      'Static heuristic inspection for lookalike domains, IP hosts, and risky TLDs — never visiting the URL.',
    icon: Link2,
    iconStyle: 'text-[#D9DEE5] bg-[#D9DEE5]/10 border-[#D9DEE5]/30',
  },
  {
    to: '/advisor',
    title: 'Scam Response Adviser',
    description:
      'Already clicked or replied? Follow a calm, guided security checklist based on your situation.',
    icon: LifeBuoy,
    iconStyle: 'text-[#C084FC] bg-[#A855F7]/15 border-[#A855F7]/40',
  },
];

const TRUST_INDICATORS = [
  { icon: EyeOff, label: 'Static-Only URL Safety' },
  { icon: Lock, label: 'Supabase RLS Privacy' },
  { icon: Sparkles, label: 'AI-Powered Threat Defense' },
];

const CAPABILITIES = [
  {
    icon: EyeOff,
    title: 'Zero Live Link Fetching',
    text: 'Submitted URLs are inspected strictly as static text. PhishBuster never opens, pings, or triggers suspicious sites.',
    accent: 'text-[#FFC857]',
  },
  {
    icon: Lock,
    title: 'Database-Enforced Privacy',
    text: 'Signed-in scan history is isolated per account with PostgreSQL Row Level Security so only you can view or delete it.',
    accent: 'text-[#22C55E]',
  },
  {
    icon: Radar,
    title: 'Explainable AI Intelligence',
    text: 'Converts complex phishing indicators into plain-English red flags, risk scores, and practical recovery advice.',
    accent: 'text-[#C084FC]',
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
      {/* Cinematic Titanium Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 text-center lg:col-span-7 lg:text-left">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-1.5 backdrop-blur-md lg:justify-start">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#FFC857]" />
            <span className="font-cyber text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFC857] sm:text-[11px]">
              Titanium Security · AI Cyber Defense
            </span>
          </div>

          <div className="space-y-3">
            <p className="font-display text-sm font-semibold tracking-[0.16em] text-[#D9DEE5]">
              Detect. Analyze. Protect.
            </p>
            <h1 className="font-cyber text-3xl font-extrabold leading-[1.1] tracking-wide sm:text-5xl lg:text-[3.4rem]">
              <span className="metallic-text">YOUR DIGITAL WORLD.</span>{' '}
              <span className="gold-text-gradient block sm:inline">YOUR SECURITY.</span>
            </h1>
          </div>

          <p className="mx-auto max-w-2xl font-display text-base font-medium leading-relaxed text-[#D9DEE5] sm:text-lg lg:mx-0">
            Intelligent phishing detection and digital threat analysis, designed to keep you one
            step ahead of cybercriminals.
          </p>

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#A1A1AA] lg:mx-0">
            Welcome to PhishBuster, an intelligent cybersecurity platform designed to identify
            phishing attempts, analyze suspicious digital communications, and protect users from
            online threats using AI-powered detection.
          </p>

          <div className="flex flex-col items-center justify-center gap-3.5 pt-2 sm:flex-row lg:justify-start">
            <a
              href="#security-tools"
              className="pb-btn-primary w-full px-7 py-3.5 text-sm sm:w-auto"
            >
              Explore Security Tools
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              to="/dashboard"
              className="pb-btn-secondary w-full px-7 py-3.5 text-sm sm:w-auto"
            >
              View Dashboard
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
            {TRUST_INDICATORS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9DEE5]/15 bg-[#1B1F23]/75 px-3 py-1.5 text-[11px] font-medium text-[#D9DEE5]/90 backdrop-blur-md transition hover:border-[#F59E0B]/45 hover:text-[#FFFFFF]"
              >
                <Icon className="h-3.5 w-3.5 text-[#FFC857]" />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* 3D Titanium & Gold Holographic Shield */}
        <div className="relative lg:col-span-5">
          <div className="relative mx-auto max-w-[440px]">
            <HeroShield3D />
            <div className="pointer-events-none mx-auto mt-2 flex w-fit items-center gap-2 rounded-full border border-[#F59E0B]/30 bg-[#1B1F23]/85 px-4 py-1.5 text-[11px] text-[#D9DEE5] backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-[#FFC857]" />
              Interactive 3D Defense Shield · Move cursor to rotate
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Tool Cards */}
      <section id="security-tools" className="mt-20 scroll-mt-24 lg:mt-24">
        <div className="mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#F59E0B]">
              // Defense Suite
            </p>
            <h2 className="metallic-text mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Command-grade tools for everyday safety.
            </h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Inspect suspicious messages, emails, and links — or follow guided recovery advice.
            </p>
          </div>
          <Link
            to="/auth"
            className="text-xs font-semibold text-[#FFC857] transition hover:text-[#FFFFFF]"
          >
            Sign in to save private scan history →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ to, title, description, icon: Icon, iconStyle }) => (
            <Link
              key={to}
              to={to}
              className="pb-card-interactive group flex flex-col justify-between p-6"
            >
              <div>
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border transition group-hover:scale-105 ${iconStyle}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-[#FFFFFF] transition group-hover:text-[#FFC857]">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B]">
                Launch tool
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Architecture Capabilities */}
      <section className="mt-16 grid gap-5 md:grid-cols-3">
        {CAPABILITIES.map(({ icon: Icon, title, text, accent }) => (
          <div key={title} className="pb-card p-6">
            <Icon className={`h-5 w-5 ${accent}`} />
            <h3 className="mt-3.5 font-display text-sm font-semibold text-[#FFFFFF]">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{text}</p>
          </div>
        ))}
      </section>

      {/* CTA Banner */}
      <section className="mt-14 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#F59E0B]/30 bg-gradient-to-r from-[#1B1F23]/90 via-[#22272D]/90 to-[#1B1F23]/90 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#FFC857]">
            <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
            Instant Guest Access
          </div>
          <h3 className="font-display text-xl font-bold text-[#FFFFFF]">
            Start scanning immediately — no sign-up required.
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Sign in anytime to unlock live Threat Radar plotting, KPI metrics, and encrypted history.
          </p>
        </div>
        <Link to="/detect/message" className="pb-btn-primary shrink-0 px-6 py-3">
          Run First Scan
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
