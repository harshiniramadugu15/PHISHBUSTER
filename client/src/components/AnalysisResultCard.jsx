import {
  AlertOctagon,
  CheckCircle2,
  ListChecks,
  ShieldCheck,
  BookmarkCheck,
  Info,
  Ban,
  PhoneCall,
  Radar,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import RiskBadge, { getRiskMeta } from './RiskBadge.jsx';

const SEVERITY_BADGE = {
  high: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  low: 'bg-slate-700/50 text-slate-300 border-slate-600/50',
};

export default function AnalysisResultCard({ result, heuristics, saved, mode = 'analysis' }) {
  if (!result) return null;

  const meta = getRiskMeta(result.risk_level);
  const score = Math.max(0, Math.min(100, Number(result.risk_score ?? 0)));

  return (
    <div className="pb-card space-y-6 p-6 sm:p-7">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <RiskBadge level={result.risk_level} size="lg" />
            {result.scam_type && (
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-200">
                {result.scam_type}
              </span>
            )}
            {result.urgency_label && (
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                {result.urgency_label}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-slate-300">{result.summary}</p>
        </div>

        {/* Risk score gauge */}
        <div className="min-w-[140px] rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-center">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Risk Score
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-white">
            {score}
            <span className="text-sm font-normal text-slate-500">/100</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-700 ${meta.barColor}`}
              style={{ width: `${score}%` }}
            />
          </div>
          {result.confidence && (
            <div className="mt-1.5 text-[11px] text-slate-500">
              Confidence: <span className="capitalize text-slate-300">{result.confidence}</span>
            </div>
          )}
        </div>
      </div>

      {/* Plain-language bottom line */}
      {result.plain_language_takeaway && (
        <div className="flex items-start gap-3 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
              Bottom Line
            </div>
            <p className="mt-0.5 text-sm font-medium text-cyan-50">
              {result.plain_language_takeaway}
            </p>
          </div>
        </div>
      )}

      {/* Analysis mode sections */}
      {mode === 'analysis' && (
        <>
          {/* Red Flags */}
          {Array.isArray(result.red_flags) && result.red_flags.length > 0 && (
            <section className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <AlertOctagon className="h-4 w-4 text-rose-400" />
                Warning Signs Detected ({result.red_flags.length})
              </h4>
              <div className="grid gap-3">
                {result.red_flags.map((flag, index) => (
                  <div
                    key={`${flag.title}-${index}`}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-100">{flag.title}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          SEVERITY_BADGE[flag.severity] || SEVERITY_BADGE.medium
                        }`}
                      >
                        {flag.severity}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {flag.explanation}
                    </p>
                    {flag.evidence && (
                      <div className="mt-2 rounded-lg border border-slate-800/80 bg-slate-900/90 px-3 py-1.5 font-mono text-[11px] text-amber-200/90">
                        “{flag.evidence}”
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Static URL Heuristic Breakdown (URL module) */}
          {heuristics && (
            <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Radar className="h-4 w-4 text-cyan-400" />
                  Static Link Inspection (No Live Fetch)
                </h4>
                <span className="font-mono text-xs text-slate-400">
                  Heuristic score: <strong className="text-slate-100">{heuristics.heuristic_score}/100</strong>
                </span>
              </div>

              {heuristics.hostname && (
                <div className="grid gap-2 text-xs sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="block text-[10px] uppercase text-slate-500">Domain</span>
                    <span className="mt-0.5 block break-all font-mono text-slate-200">
                      {heuristics.hostname}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="block text-[10px] uppercase text-slate-500">Protocol</span>
                    <span className="mt-0.5 block font-mono uppercase text-slate-200">
                      {heuristics.protocol || 'unknown'}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <span className="block text-[10px] uppercase text-slate-500">Extension (TLD)</span>
                    <span className="mt-0.5 block font-mono text-slate-200">
                      {heuristics.tld ? `.${heuristics.tld}` : 'none'}
                    </span>
                  </div>
                </div>
              )}

              {heuristics.flags?.length > 0 && (
                <ul className="space-y-1.5 pt-1 text-xs text-slate-300">
                  {heuristics.flags.map((hFlag) => (
                    <li key={hFlag.id} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>
                        <strong className="text-slate-100">{hFlag.title}:</strong> {hFlag.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Safe Signals */}
          {Array.isArray(result.safe_signals) && result.safe_signals.length > 0 && (
            <section className="space-y-2">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Reassuring Signals
              </h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {result.safe_signals.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 text-xs text-emerald-100/90"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Recommended Actions */}
          {Array.isArray(result.recommended_actions) && result.recommended_actions.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ListChecks className="h-4 w-4 text-cyan-400" />
                What You Should Do Next
              </h4>
              <ol className="space-y-2">
                {result.recommended_actions.map((action, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-slate-200"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-mono text-xs font-bold text-cyan-300">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{action}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}

      {/* Safety Advisor mode sections */}
      {mode === 'advisor' && (
        <div className="grid gap-5 md:grid-cols-2">
          {result.immediate_steps?.length > 0 && (
            <section className="space-y-2.5 md:col-span-2">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ListChecks className="h-4 w-4 text-cyan-400" />
                Immediate Steps (Do These First)
              </h4>
              <ol className="space-y-2">
                {result.immediate_steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-4 py-3 text-sm text-slate-100"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 font-mono text-xs font-bold text-cyan-300">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {result.follow_up_steps?.length > 0 && (
            <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Follow-Up Protection
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                {result.follow_up_steps.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.what_not_to_do?.length > 0 && (
            <section className="space-y-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-rose-200">
                <Ban className="h-4 w-4 text-rose-400" />
                What NOT to Do
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-rose-100/90">
                {result.what_not_to_do.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.who_to_contact?.length > 0 && (
            <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4 md:col-span-2">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <PhoneCall className="h-4 w-4 text-amber-400" />
                Who to Contact
              </h4>
              <ul className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
                {result.who_to_contact.map((contact, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
                  >
                    {contact}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Persistence status footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4 text-xs">
        {saved ? (
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <BookmarkCheck className="h-4 w-4" />
            Saved privately to your{' '}
            <Link to="/history" className="underline hover:text-emerald-200">
              Scan History
            </Link>
          </span>
        ) : (
          <span className="text-slate-400">
            Guest scan (not saved).{' '}
            <Link to="/auth" className="text-cyan-300 underline hover:text-cyan-200">
              Sign in
            </Link>{' '}
            to keep a private history.
          </span>
        )}
        <span className="text-[11px] text-slate-500">
          AI advisory — always verify through official channels.
        </span>
      </div>
    </div>
  );
}
