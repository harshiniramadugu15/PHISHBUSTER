import { Shield } from 'lucide-react';

export default function LoadingScanner({
  title = 'Analyzing with PhishBuster AI…',
  subtitle = 'Scanning for manipulation tactics, spoofing cues, and threat indicators.',
}) {
  return (
    <div className="pb-card relative overflow-hidden p-8 text-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scanLine bg-gradient-to-b from-transparent via-[#F59E0B]/15 to-transparent" />
      <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-spinSlow rounded-full border-2 border-dashed border-[#F59E0B]/55" />
        <span className="absolute inset-2.5 rounded-full border border-[#D9DEE5]/25" />
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFC857]/45 bg-[#1B1F23] shadow-glow-amber">
          <Shield className="h-6 w-6 animate-pulse text-[#FFC857]" />
        </span>
      </div>
      <h3 className="relative mt-5 font-display text-base font-semibold text-[#FFFFFF]">{title}</h3>
      <p className="relative mt-1.5 text-sm text-[#A1A1AA]">{subtitle}</p>
      <div className="relative mx-auto mt-5 flex max-w-xs justify-center gap-2">
        <span className="h-1.5 w-10 animate-pulse rounded-full bg-[#F59E0B]/85" />
        <span className="h-1.5 w-8 animate-pulse rounded-full bg-[#FFC857]/80 [animation-delay:150ms]" />
        <span className="h-1.5 w-12 animate-pulse rounded-full bg-[#D9DEE5]/45 [animation-delay:300ms]" />
      </div>
    </div>
  );
}
