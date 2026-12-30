import { ShieldCheck, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-[#050810]/90">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              PhishBuster
            </div>
            <p className="max-w-lg text-xs leading-relaxed text-slate-400">
              AI-assisted scam awareness tool. Results are advisory only and never replace official
              verification from your bank, employer, or service provider. Links are inspected
              statically — we never visit or open suspicious URLs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <Link to="/detect/message" className="hover:text-cyan-300">
              Message Detector
            </Link>
            <Link to="/detect/email" className="hover:text-cyan-300">
              Email Detector
            </Link>
            <Link to="/detect/url" className="hover:text-cyan-300">
              Link Analyzer
            </Link>
            <Link to="/advisor" className="hover:text-cyan-300">
              Safety Advisor
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-emerald-300">
              <Lock className="h-3 w-3" />
              Static-Only URL Safety
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
