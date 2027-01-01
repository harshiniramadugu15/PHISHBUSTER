import { ShieldCheck, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#D9DEE5]/10 bg-[#111315]/90 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
              <span className="font-cyber text-sm font-bold tracking-wider text-[#FFFFFF]">
                PHISH<span className="text-[#F59E0B]">BUSTER</span>
              </span>
              <span className="text-xs text-[#FFC857]">· Detect. Analyze. Protect.</span>
            </div>
            <p className="max-w-lg text-xs leading-relaxed text-[#A1A1AA]">
              AI-assisted cybersecurity awareness platform. Assessments are advisory only and never
              replace official verification from your bank, employer, or service provider. Links
              are inspected statically — never opened or executed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
            <Link to="/detect/message" className="transition hover:text-[#FFC857]">
              Messages
            </Link>
            <Link to="/detect/email" className="transition hover:text-[#FFC857]">
              Emails
            </Link>
            <Link to="/detect/url" className="transition hover:text-[#FFC857]">
              Links
            </Link>
            <Link to="/advisor" className="transition hover:text-[#FFC857]">
              Adviser
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/35 bg-[#22C55E]/10 px-3 py-1 text-[11px] font-medium text-[#22C55E]">
              <Lock className="h-3 w-3" />
              Static-Only URL Safety
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
