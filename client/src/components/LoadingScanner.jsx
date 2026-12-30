import { Shield } from 'lucide-react';

export default function LoadingScanner({
  title = 'Analyzing with PhishBuster AI...',
  subtitle = 'Checking manipulation tactics, impersonation cues, and safety signals.',
}) {
  return (
    <div className="pb-card relative overflow-hidden p-8 text-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 animate-scanLine bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent" />
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10">
        <Shield className="h-8 w-8 animate-pulse text-cyan-300" />
      </div>
      <h3 className="relative mt-4 text-base font-semibold text-white">{title}</h3>
      <p className="relative mt-1.5 text-sm text-slate-400">{subtitle}</p>
      <div className="relative mx-auto mt-5 flex max-w-xs justify-center gap-1.5">
        <span className="h-1.5 w-10 animate-pulse rounded-full bg-cyan-400/70" />
        <span className="h-1.5 w-6 animate-pulse rounded-full bg-emerald-400/60 [animation-delay:150ms]" />
        <span className="h-1.5 w-14 animate-pulse rounded-full bg-cyan-400/50 [animation-delay:300ms]" />
      </div>
    </div>
  );
}
