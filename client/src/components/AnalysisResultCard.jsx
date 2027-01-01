import { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ListChecks,
  ShieldCheck,
  BookmarkCheck,
  Sparkles,
  Ban,
  PhoneCall,
  Radar,
  FileText,
  Image as ImageIcon,
  GitCompareArrows,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import RiskBadge, { getRiskMeta } from './RiskBadge.jsx';

const SEVERITY_BADGE = {
  high: 'bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/35',
  medium: 'bg-[#F59E0B]/15 text-[#FFC857] border-[#F59E0B]/35',
  low: 'bg-[#A855F7]/15 text-[#D8B4FE] border-[#A855F7]/35',
};

const CERTAINTY_BADGE = {
  confirmed: {
    label: 'Confirmed',
    className: 'bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/40',
  },
  warning_sign: {
    label: 'Warning Sign',
    className: 'bg-[#F59E0B]/15 text-[#FFC857] border-[#F59E0B]/40',
  },
  uncertain: {
    label: 'Uncertain',
    className: 'bg-[#A855F7]/15 text-[#D8B4FE] border-[#A855F7]/40',
  },
};

const SOURCE_BADGE = {
  typed: { label: 'Typed Input', className: 'border-[#D9DEE5]/25 bg-[#1B1F23] text-[#D9DEE5]' },
  screenshot: {
    label: 'Screenshot',
    className: 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FFC857]',
  },
  both: {
    label: 'Cross-Check',
    className: 'border-[#A855F7]/40 bg-[#A855F7]/15 text-[#E9D5FF]',
  },
};

const CONFIDENCE_BAR = {
  high: { label: 'High', width: 'w-full', color: 'bg-[#22C55E]' },
  medium: { label: 'Medium', width: 'w-2/3', color: 'bg-[#F59E0B]' },
  low: { label: 'Low', width: 'w-1/3', color: 'bg-[#A855F7]' },
};

export default function AnalysisResultCard({
  result,
  heuristics,
  screenshotMeta,
  saved,
  mode = 'analysis',
}) {
  const [showOcr, setShowOcr] = useState(false);

  if (!result) return null;

  const meta = getRiskMeta(result.risk_level);
  const hasScore = typeof result.risk_score === 'number' && !Number.isNaN(result.risk_score);
  const score = hasScore ? Math.max(0, Math.min(100, result.risk_score)) : null;
  const conf = result.confidence ? CONFIDENCE_BAR[result.confidence.toLowerCase()] : null;

  const resolvedScreenshotMeta =
    Array.isArray(screenshotMeta) && screenshotMeta.length > 0
      ? screenshotMeta
      : Array.isArray(result.screenshot_meta)
        ? result.screenshot_meta
        : [];

  const textFindings = Array.isArray(result.text_analysis_findings)
    ? result.text_analysis_findings
    : [];
  const screenshotFindings = Array.isArray(result.screenshot_analysis_findings)
    ? result.screenshot_analysis_findings
    : [];
  const crossCheckNotes = Array.isArray(result.cross_check_notes)
    ? result.cross_check_notes
    : [];
  const uncertaintyNotes = Array.isArray(result.uncertainty_notes)
    ? result.uncertainty_notes
    : [];
  const hasSplitFindings =
    textFindings.length > 0 || screenshotFindings.length > 0 || resolvedScreenshotMeta.length > 0;

  return (
    <div className={`pb-card space-y-6 border p-6 sm:p-7 ${meta.accentBorder}`}>
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-5 sm:flex-row sm:items-start">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <RiskBadge level={result.risk_level} size="lg" />
            {resolvedScreenshotMeta.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FFC857]">
                <ImageIcon className="h-3 w-3" />
                Combined Report ({resolvedScreenshotMeta.length} Image
                {resolvedScreenshotMeta.length === 1 ? '' : 's'})
              </span>
            )}
            {result.scam_type && (
              <span className="rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 px-3 py-1 text-xs font-medium text-[#E9D5FF]">
                {result.scam_type}
              </span>
            )}
            {result.urgency_label && (
              <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-xs font-medium text-[#FFC857]">
                {result.urgency_label}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-[#D9DEE5]">{result.summary}</p>
        </div>

        {(score !== null || conf) && (
          <div className="min-w-[172px] rounded-2xl border border-[#F59E0B]/25 bg-[#111315]/85 p-4 text-center">
            {score !== null && (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                  Risk Score
                </div>
                <div className="mt-1 font-cyber text-3xl font-bold text-[#FFFFFF]">
                  {score}
                  <span className="text-sm font-normal text-[#A1A1AA]">/100</span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#22272D]">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${meta.barColor}`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </>
            )}

            {conf && (
              <div className={score !== null ? 'mt-3 border-t border-white/10 pt-2.5' : ''}>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  <span>Confidence</span>
                  <span className="font-semibold text-[#FFFFFF]">{conf.label}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#22272D]">
                  <div className={`h-full rounded-full ${conf.width} ${conf.color}`} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Key Insight */}
      {result.plain_language_takeaway && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#A855F7]/35 bg-[#A855F7]/10 p-4">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#C084FC]" />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[#D8B4FE]">
              Key Insight
            </div>
            <p className="mt-0.5 text-sm font-medium text-[#FFFFFF]">
              {result.plain_language_takeaway}
            </p>
          </div>
        </div>
      )}

      {/* Uncertainty / OCR Quality Notice */}
      {(uncertaintyNotes.length > 0 ||
        resolvedScreenshotMeta.some((m) => m.quality !== 'good')) && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4 text-xs text-[#FEF3C7]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC857]" />
          <div className="space-y-1">
            <div className="font-semibold uppercase tracking-wider text-[#FFC857]">
              Uncertainty &amp; Image Quality Notes
            </div>
            <ul className="list-disc space-y-1 pl-4 text-[#FEF3C7]/90">
              {resolvedScreenshotMeta
                .filter((m) => m.quality_note)
                .map((m) => (
                  <li key={`q-${m.index}`}>
                    Screenshot #{m.index} ({m.filename}): {m.quality_note}
                  </li>
                ))}
              {uncertaintyNotes.map((note, idx) => (
                <li key={`u-${idx}`}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Side-by-Side Combined Findings (Text vs Screenshot OCR + Visual) */}
      {hasSplitFindings && (
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#D9DEE5]/15 bg-[#111315]/75 p-4">
            <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
              <FileText className="h-4 w-4 text-[#D9DEE5]" />
              Text Analysis Findings
            </h4>
            {textFindings.length === 0 ? (
              <p className="mt-2.5 text-xs text-[#A1A1AA]">
                No separate manually typed text findings recorded for this scan.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {textFindings.map((item, idx) => {
                  const cert = CERTAINTY_BADGE[item.certainty] || CERTAINTY_BADGE.warning_sign;
                  return (
                    <li key={idx} className="space-y-1 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[#D9DEE5]">{item.finding}</span>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase ${cert.className}`}
                        >
                          {cert.label}
                        </span>
                      </div>
                      {item.evidence && (
                        <div className="rounded border border-white/10 bg-[#1B1F23] px-2.5 py-1 font-mono text-[10px] text-[#FFC857]">
                          “{item.evidence}”
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#111315]/75 p-4">
            <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
              <ImageIcon className="h-4 w-4 text-[#FFC857]" />
              Screenshot Findings (OCR + Visual)
            </h4>
            {screenshotFindings.length === 0 ? (
              <p className="mt-2.5 text-xs text-[#A1A1AA]">
                {resolvedScreenshotMeta.length > 0
                  ? 'No additional distinct red flags were observed in the attached screenshot(s).'
                  : 'Attach an optional screenshot to include OCR and visual checks.'}
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {screenshotFindings.map((item, idx) => {
                  const cert = CERTAINTY_BADGE[item.certainty] || CERTAINTY_BADGE.warning_sign;
                  return (
                    <li key={idx} className="space-y-1 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[#D9DEE5]">{item.finding}</span>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase ${cert.className}`}
                        >
                          {cert.label}
                        </span>
                      </div>
                      {item.evidence && (
                        <div className="rounded border border-[#F59E0B]/20 bg-[#F59E0B]/10 px-2.5 py-1 font-mono text-[10px] text-[#FFC857]">
                          “{item.evidence}”
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Cross-Check Comparison Notes */}
      {crossCheckNotes.length > 0 && (
        <section className="space-y-2 rounded-2xl border border-[#A855F7]/30 bg-[#A855F7]/10 p-4">
          <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
            <GitCompareArrows className="h-4 w-4 text-[#C084FC]" />
            Cross-Check Comparison (Typed vs Screenshot)
          </h4>
          <ul className="space-y-1.5 text-xs text-[#E9D5FF]">
            {crossCheckNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C084FC]" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Analysis Mode Details */}
      {mode === 'analysis' && (
        <>
          {Array.isArray(result.red_flags) && result.red_flags.length > 0 && (
            <section className="space-y-3">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                <AlertOctagon className="h-4 w-4 text-[#EF4444]" />
                Detected Warning Signs ({result.red_flags.length})
              </h4>
              <div className="grid gap-3">
                {result.red_flags.map((flag, index) => {
                  const src = SOURCE_BADGE[flag.source] || SOURCE_BADGE.typed;
                  const cert = CERTAINTY_BADGE[flag.certainty] || CERTAINTY_BADGE.warning_sign;
                  return (
                    <div
                      key={`${flag.title}-${index}`}
                      className="rounded-xl border border-white/10 bg-[#111315]/75 p-4 transition hover:border-[#F59E0B]/35"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#FFFFFF]">{flag.title}</span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${src.className}`}
                          >
                            {src.label}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${cert.className}`}
                          >
                            {cert.label}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
                              SEVERITY_BADGE[flag.severity] || SEVERITY_BADGE.medium
                            }`}
                          >
                            {flag.severity}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                        {flag.explanation}
                      </p>
                      {flag.evidence && (
                        <div className="mt-2.5 rounded-lg border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-3 py-1.5 font-mono text-[11px] text-[#FFC857]">
                          “{flag.evidence}”
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {heuristics && (
            <section className="space-y-3 rounded-2xl border border-[#F59E0B]/25 bg-[#111315]/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                  <Radar className="h-4 w-4 text-[#F59E0B]" />
                  Static URL Analysis (No Live Fetch)
                </h4>
                <span className="font-mono text-xs text-[#A1A1AA]">
                  Heuristic score:{' '}
                  <strong className="text-[#FFC857]">{heuristics.heuristic_score}/100</strong>
                </span>
              </div>

              {heuristics.hostname && (
                <div className="grid gap-2.5 text-xs sm:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-[#1B1F23] p-3">
                    <span className="block text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Domain / Host
                    </span>
                    <span className="mt-0.5 block break-all font-mono text-[#FFFFFF]">
                      {heuristics.hostname}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#1B1F23] p-3">
                    <span className="block text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Protocol
                    </span>
                    <span className="mt-0.5 block font-mono uppercase text-[#FFFFFF]">
                      {heuristics.protocol || 'unknown'}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#1B1F23] p-3">
                    <span className="block text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Extension
                    </span>
                    <span className="mt-0.5 block font-mono text-[#FFFFFF]">
                      {heuristics.tld ? `.${heuristics.tld}` : 'none'}
                    </span>
                  </div>
                </div>
              )}

              {heuristics.flags?.length > 0 && (
                <ul className="space-y-1.5 pt-1 text-xs text-[#A1A1AA]">
                  {heuristics.flags.map((hFlag) => (
                    <li key={hFlag.id} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
                      <span>
                        <strong className="text-[#FFFFFF]">{hFlag.title}:</strong> {hFlag.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {Array.isArray(result.safe_signals) && result.safe_signals.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
                Safe / Positive Indicators
              </h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {result.safe_signals.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-xl border border-[#22C55E]/25 bg-[#22C55E]/10 px-3.5 py-2.5 text-xs text-[#DCFCE7]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {Array.isArray(result.recommended_actions) && result.recommended_actions.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                <ListChecks className="h-4 w-4 text-[#FFC857]" />
                Recommended Next Steps
              </h4>
              <ol className="space-y-2">
                {result.recommended_actions.map((action, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#111315]/75 px-4 py-3 text-sm text-[#D9DEE5]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 font-mono text-xs font-bold text-[#FFC857]">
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

      {/* Adviser Mode Details */}
      {mode === 'advisor' && (
        <div className="grid gap-5 md:grid-cols-2">
          {result.immediate_steps?.length > 0 && (
            <section className="space-y-2.5 md:col-span-2">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                <ListChecks className="h-4 w-4 text-[#FFC857]" />
                Immediate Steps (Do These First)
              </h4>
              <ol className="space-y-2">
                {result.immediate_steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-4 py-3 text-sm text-[#FFFFFF]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B]/25 font-mono text-xs font-bold text-[#FFC857]">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {result.follow_up_steps?.length > 0 && (
            <section className="space-y-2.5 rounded-2xl border border-[#22C55E]/25 bg-[#22C55E]/5 p-4">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
                Follow-Up Protection
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-[#DCFCE7]">
                {result.follow_up_steps.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.what_not_to_do?.length > 0 && (
            <section className="space-y-2.5 rounded-2xl border border-[#EF4444]/30 bg-[#EF4444]/5 p-4">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FCA5A5]">
                <Ban className="h-4 w-4 text-[#EF4444]" />
                What NOT to Do
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-[#FEE2E2]">
                {result.what_not_to_do.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EF4444]" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.who_to_contact?.length > 0 && (
            <section className="space-y-2.5 rounded-2xl border border-[#A855F7]/30 bg-[#A855F7]/5 p-4 md:col-span-2">
              <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFFFFF]">
                <PhoneCall className="h-4 w-4 text-[#C084FC]" />
                Official Contacts
              </h4>
              <ul className="grid gap-2 text-xs text-[#D9DEE5] sm:grid-cols-2">
                {result.who_to_contact.map((contact, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-white/10 bg-[#111315]/75 px-3.5 py-2.5"
                  >
                    {contact}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Collapsible Extracted OCR Transcript (Non-clickable plain text) */}
      {resolvedScreenshotMeta.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-[#111315]/70">
          <button
            type="button"
            onClick={() => setShowOcr((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-[#D9DEE5] transition hover:text-[#FFC857]"
          >
            <span>
              Extracted OCR Summary ({resolvedScreenshotMeta.length} screenshot
              {resolvedScreenshotMeta.length === 1 ? '' : 's'})
            </span>
            {showOcr ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showOcr && (
            <div className="space-y-3 border-t border-white/10 p-4">
              {resolvedScreenshotMeta.map((item) => (
                <div key={item.index} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono text-[#FFC857]">
                      #{item.index} · {item.filename}
                    </span>
                    <span className="text-[#A1A1AA]">
                      OCR Quality: <strong className="capitalize text-[#FFFFFF]">{item.quality}</strong>{' '}
                      ({item.ocr_confidence}%)
                    </span>
                  </div>
                  <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-[#1B1F23] p-3 font-mono text-[10px] text-[#D9DEE5]">
                    {item.ocr_text_preview || '[No readable text extracted]'}
                  </pre>
                  {item.extracted_urls?.length > 0 && (
                    <div className="text-[10px] text-[#A1A1AA]">
                      Static URLs found (never opened):{' '}
                      {item.extracted_urls.map((u, idx) => (
                        <span key={idx} className="mr-2 font-mono text-[#FFC857]">
                          {u.url} ({u.preliminary_risk})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs">
        {saved ? (
          <span className="inline-flex items-center gap-1.5 text-[#22C55E]">
            <BookmarkCheck className="h-4 w-4" />
            Saved privately to your{' '}
            <Link to="/history" className="underline hover:text-[#FFFFFF]">
              Scan History
            </Link>
          </span>
        ) : (
          <span className="text-[#A1A1AA]">
            Guest scan (not saved).{' '}
            <Link to="/auth" className="text-[#FFC857] underline hover:text-[#FFFFFF]">
              Sign in
            </Link>{' '}
            to keep private history.
          </span>
        )}
        <span className="text-[11px] text-[#A1A1AA]/85">
          AI advisory — screenshots do not guarantee certainty. Never trust unverified links.
        </span>
      </div>
    </div>
  );
}
