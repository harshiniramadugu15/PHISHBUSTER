import { useState } from 'react';
import { z } from 'zod';
import { MessageSquareWarning, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';
import ScreenshotAttachment from '../components/ScreenshotAttachment.jsx';

const textOnlySchema = z.object({
  channel: z.enum(['sms', 'whatsapp', 'telegram', 'social_dm', 'other']),
  sender: z.string().max(200),
  message: z
    .string()
    .trim()
    .min(5, 'Please paste at least 5 characters of the message or attach a screenshot.')
    .max(5000, 'Message must be 5,000 characters or fewer.'),
});

const SAMPLES = [
  {
    label: 'Fake Bank KYC SMS',
    channel: 'sms',
    sender: '+91-9876500123',
    message:
      'URGENT: Your bank account will be SUSPENDED today due to incomplete KYC. Update immediately at http://sbi-kyc-verify-now.xyz/login or lose access. Share OTP to confirm.',
  },
  {
    label: 'Fake WhatsApp Job Offer',
    channel: 'whatsapp',
    sender: 'HR Recruiter',
    message:
      'Hi! I am Priya from Global Media. Earn Rs 4,500/day working 1 hour from home liking YouTube videos! No experience needed. Send "YES" on Telegram @fast_tasks_hr to start and pay a refundable Rs 999 registration fee.',
  },
  {
    label: 'Legitimate Appointment Text',
    channel: 'sms',
    sender: 'CityDental',
    message:
      'Reminder: Your dental check-up is scheduled for Thursday at 10:30 AM. Call our front desk at the number on your appointment card if you need to reschedule. Reply STOP to opt out.',
  },
];

export default function MessageDetector() {
  const [channel, setChannel] = useState('sms');
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [screenshots, setScreenshots] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  function loadSample(sample) {
    setChannel(sample.channel);
    setSender(sample.sender);
    setMessage(sample.message);
    setError('');
    setResponse(null);
  }

  function handleReset() {
    setSender('');
    setMessage('');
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
      const parsed = textOnlySchema.safeParse({ channel, sender, message });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Invalid input.');
        return;
      }
    } else if (message.trim().length > 5000) {
      setError('Message must be 5,000 characters or fewer.');
      return;
    }

    setLoading(true);
    setUploadProgress(hasScreenshots ? 8 : 0);
    setStatusLabel(hasScreenshots ? 'Validating screenshot(s)…' : '');
    try {
      const data = await api.analyzeMessage(
        { channel, sender: sender.trim(), message: message.trim() },
        screenshots,
        (pct, label) => {
          setUploadProgress(pct);
          setStatusLabel(label);
        }
      );
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not analyze message.');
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
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3.5 py-1 text-xs font-medium text-[#FFC857]">
          <MessageSquareWarning className="h-3.5 w-3.5" />
          SMS &amp; Chat Message Detector
        </div>
        <h1 className="metallic-text font-cyber text-2xl font-bold tracking-wide sm:text-3xl">
          Check Suspicious Messages
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Paste any text from SMS, WhatsApp, Telegram, or social media DMs — and optionally attach
          screenshots for OCR + visual cross-checking.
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
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="channel" className="mb-1.5 block text-xs font-medium text-[#D9DEE5]">
              Message Type / Channel
            </label>
            <select
              id="channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="pb-input"
            >
              <option value="sms">SMS / Text Message</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="telegram">Telegram</option>
              <option value="social_dm">Social Media DM</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="sender" className="mb-1.5 block text-xs font-medium text-[#D9DEE5]">
              Sender Name or Number <span className="text-[#A1A1AA]">(optional)</span>
            </label>
            <input
              id="sender"
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="e.g. +1-555-0192 or BankAlert"
              className="pb-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="mb-1.5 block text-xs font-medium text-[#D9DEE5]">
            Suspicious Message Content{' '}
            {screenshots.length > 0 && (
              <span className="text-[#A1A1AA]">(optional when screenshot attached)</span>
            )}
          </label>
          <textarea
            id="message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste the exact message here, or attach a screenshot below…"
            className="pb-input resize-y"
          />
          <div className="mt-1.5 text-right font-mono text-[11px] text-[#A1A1AA]">
            {message.length} / 5000
          </div>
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
          helperText="Attach up to 3 screenshots of SMS, WhatsApp, Telegram, or DM conversations for OCR + visual checks."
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
              ? 'Analyzing…'
              : screenshots.length > 0
                ? 'Analyze Message & Screenshots'
                : 'Analyze Message'}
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
              ? 'Running OCR & multimodal threat analysis…'
              : 'Scanning message for scam tactics…'
          }
          subtitle={
            screenshots.length > 0
              ? 'Extracting visible text, inspecting visual branding cues, and cross-checking evidence.'
              : 'Analyzing urgency cues, fake rewards, OTP traps, and impersonation signals.'
          }
        />
      )}

      {response && (
        <AnalysisResultCard
          result={response.result}
          screenshotMeta={response.screenshot_meta}
          saved={response.saved}
          mode="analysis"
        />
      )}
    </div>
  );
}
