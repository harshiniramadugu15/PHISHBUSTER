import { useState } from 'react';
import { z } from 'zod';
import { LifeBuoy, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';
import ScreenshotAttachment from '../components/ScreenshotAttachment.jsx';

const ACTIONS = [
  { id: 'clicked_link', label: 'Clicked a suspicious link' },
  { id: 'entered_password', label: 'Entered a password' },
  { id: 'shared_otp', label: 'Shared an OTP / code' },
  { id: 'shared_card_or_bank', label: 'Shared card or bank details' },
  { id: 'downloaded_file', label: 'Downloaded or installed a file' },
  { id: 'replied_to_sender', label: 'Replied to the sender' },
  { id: 'sent_money', label: 'Sent money / UPI transfer' },
  { id: 'nothing_yet', label: 'Nothing yet (just checking)' },
];

const SAMPLES = [
  {
    label: 'Clicked Link & Entered Password',
    scenario:
      'I received a text pretending to be my bank saying my account was locked. I clicked the link, entered my email and password, and then got suspicious when it asked for my OTP. I closed the tab before entering the OTP.',
    actionsTaken: ['clicked_link', 'entered_password'],
    deviceType: 'android',
  },
  {
    label: 'Shared OTP Over Phone',
    scenario:
      'Someone claiming to be from a courier company called about a stuck package and asked me to read back a 6-digit code to reschedule delivery. I read it out before realizing it was actually a WhatsApp verification SMS.',
    actionsTaken: ['shared_otp'],
    deviceType: 'iphone',
  },
];

const textOnlySchema = z.object({
  scenario: z
    .string()
    .trim()
    .min(10, 'Please describe what happened (at least 10 characters) or attach a screenshot.')
    .max(4000, 'Description must be 4,000 characters or fewer.'),
});

export default function SafetyAdvisor() {
  const [scenario, setScenario] = useState('');
  const [actionsTaken, setActionsTaken] = useState([]);
  const [deviceType, setDeviceType] = useState('android');
  const [screenshots, setScreenshots] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  function toggleAction(id) {
    setActionsTaken((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function loadSample(sample) {
    setScenario(sample.scenario);
    setActionsTaken(sample.actionsTaken);
    setDeviceType(sample.deviceType);
    setError('');
    setResponse(null);
  }

  function handleReset() {
    setScenario('');
    setActionsTaken([]);
    setScreenshots([]);
    setUploadProgress(0);
    setStatusLabel('');
    setError('');
    setResponse(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResponse(null);

    const hasScreenshots = screenshots.length > 0;
    if (!hasScreenshots) {
      const parsed = textOnlySchema.safeParse({ scenario });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Please check your description.');
        return;
      }
    } else if (scenario.trim().length > 4000) {
      setError('Description must be 4,000 characters or fewer.');
      return;
    }

    setLoading(true);
    setUploadProgress(hasScreenshots ? 8 : 0);
    setStatusLabel(hasScreenshots ? 'Validating screenshot(s)…' : '');
    try {
      const data = await api.getSafetyAdvice(
        {
          scenario: scenario.trim(),
          actionsTaken,
          deviceType,
        },
        screenshots,
        (pct, label) => {
          setUploadProgress(pct);
          setStatusLabel(label);
        }
      );
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not generate safety advice.');
      setUploadProgress(0);
      setStatusLabel('');
    } finally {
      setLoading(false);
      if (!hasScreenshots) {
        setUploadProgress(0);
        setStatusLabel('');
      }
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#A855F7]/40 bg-[#A855F7]/15 px-3.5 py-1 text-xs font-medium text-[#D8B4FE]">
          <LifeBuoy className="h-3.5 w-3.5" />
          Guided Scam Response Adviser
        </div>
        <h1 className="metallic-text font-cyber text-2xl font-bold tracking-wide sm:text-3xl">
          Already Clicked or Replied?
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Stay calm. Describe what happened — and optionally attach screenshots of the message,
          payment screen, or warning prompt for more tailored recovery steps.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#A1A1AA]">Try an example:</span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => loadSample(sample)}
            className="rounded-xl border border-[#D9DEE5]/15 bg-[#1B1F23]/80 px-3 py-1.5 text-xs text-[#D9DEE5] transition hover:border-[#F59E0B]/55 hover:bg-[#22272D] hover:text-[#FFC857]"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="pb-card space-y-5 p-6 sm:p-7">
        <div>
          <span className="mb-2 block text-xs font-medium text-[#D9DEE5]">
            What happened already? <span className="text-[#A1A1AA]">(select any that apply)</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {ACTIONS.map((action) => {
              const selected = actionsTaken.includes(action.id);
              return (
                <button
                  key={action.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleAction(action.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    selected
                      ? 'border-[#F59E0B]/70 bg-[#F59E0B]/20 text-[#FFC857] shadow-[0_0_16px_-8px_rgba(245,158,11,0.65)]'
                      : 'border-white/10 bg-[#111315]/80 text-[#A1A1AA] hover:border-[#F59E0B]/40 hover:text-[#FFFFFF]'
                  }`}
                >
                  {action.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-w-xs">
          <label
            htmlFor="device-type"
            className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
          >
            Device you used
          </label>
          <select
            id="device-type"
            value={deviceType}
            onChange={(e) => setDeviceType(e.target.value)}
            className="pb-input"
          >
            <option value="android">Android Phone</option>
            <option value="iphone">iPhone / iPad</option>
            <option value="windows">Windows PC / Laptop</option>
            <option value="mac">MacBook / iMac</option>
            <option value="other">Other / Not sure</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="scenario"
            className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
          >
            Describe what happened{' '}
            {screenshots.length > 0 && (
              <span className="text-[#A1A1AA]">(optional when screenshot attached)</span>
            )}
          </label>
          <textarea
            id="scenario"
            rows={5}
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            placeholder="Never paste real passwords, OTP codes, or card numbers. Describe the situation or attach screenshots below…"
            className="pb-input resize-y"
          />
          <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
            Privacy tip: Blur or avoid sharing real passwords, bank PINs, or full card numbers.
          </p>
        </div>

        <ScreenshotAttachment
          files={screenshots}
          onChange={(next) => {
            setScreenshots(next);
            setUploadProgress(0);
            setStatusLabel('');
          }}
          maxFiles={3}
          disabled={loading}
          uploadProgress={uploadProgress}
          statusLabel={statusLabel}
          helperText="Attach up to 3 screenshots (e.g., suspicious chat, fake alert, or payment screen) for context-aware recovery steps."
        />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3.5 text-xs text-[#FCA5A5]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading} className="pb-btn-primary">
            <Sparkles className="h-4 w-4" />
            {loading
              ? 'Preparing Plan…'
              : screenshots.length > 0
                ? 'Get Checklist & Analyze Screenshots'
                : 'Get Safety Checklist'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading} className="pb-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>
      </form>

      {loading && (
        <LoadingScanner
          title={
            screenshots.length > 0
              ? 'Reviewing screenshots & building your checklist…'
              : 'Building your recovery checklist…'
          }
          subtitle="Prioritizing immediate account protection steps tailored to your situation and device."
        />
      )}

      {response && (
        <AnalysisResultCard
          result={response.result}
          screenshotMeta={response.screenshot_meta}
          saved={response.saved}
          mode="advisor"
        />
      )}
    </div>
  );
}
