import { useState } from 'react';
import { z } from 'zod';
import { MailWarning, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';
import ScreenshotAttachment from '../components/ScreenshotAttachment.jsx';

const textOnlySchema = z.object({
  sender: z.string().max(250),
  subject: z.string().max(300),
  body: z
    .string()
    .trim()
    .min(10, 'Please paste at least 10 characters of the email body or attach a screenshot.')
    .max(10000, 'Email body must be 10,000 characters or fewer.'),
});

const SAMPLES = [
  {
    label: 'Spoofed Microsoft Password Reset',
    sender: 'Microsoft Security Team <alert-verify@micros0ft-support-desk.top>',
    subject: 'Final Notice: Unusual Sign-in Detected — Account Locked in 2 Hours',
    body:
      'Dear User,\n\nWe detected unauthorized login attempts on your Outlook mailbox from an unknown device. To avoid permanent deletion of your emails and files, verify your password immediately using our secure portal:\n\nhttps://micros0ft-support-desk.top/auth/verify\n\nFailure to respond within 2 hours will suspend your account.\n\nIT Security Desk',
  },
  {
    label: 'Legitimate Newsletter',
    sender: 'Weekly Tech Digest <digest@example-newsletter.org>',
    subject: 'This Week: 5 Tips for Stronger Passwords',
    body:
      'Hi there,\n\nHere are this week’s top articles on password managers, passkeys, and keeping your devices updated. No action is needed from your side. You can manage your subscription preferences anytime from your account settings.\n\nHappy reading!',
  },
];

export default function EmailDetector() {
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [screenshots, setScreenshots] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  function loadSample(sample) {
    setSender(sample.sender);
    setSubject(sample.subject);
    setBody(sample.body);
    setError('');
    setResponse(null);
  }

  function handleReset() {
    setSender('');
    setSubject('');
    setBody('');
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
      const parsed = textOnlySchema.safeParse({ sender, subject, body });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Invalid input.');
        return;
      }
    } else if (body.trim().length > 10000) {
      setError('Email body must be 10,000 characters or fewer.');
      return;
    }

    setLoading(true);
    setUploadProgress(hasScreenshots ? 8 : 0);
    setStatusLabel(hasScreenshots ? 'Validating screenshot(s)…' : '');
    try {
      const data = await api.analyzeEmail(
        { sender: sender.trim(), subject: subject.trim(), body: body.trim() },
        screenshots,
        (pct, label) => {
          setUploadProgress(pct);
          setStatusLabel(label);
        }
      );
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not analyze email.');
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
        <div className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-1 text-xs font-medium text-[#86EFAC]">
          <MailWarning className="h-3.5 w-3.5" />
          Email Phishing Detector
        </div>
        <h1 className="metallic-text font-cyber text-2xl font-bold tracking-wide sm:text-3xl">
          Inspect Suspicious Emails
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Include the sender address and subject line when available — and optionally attach email
          screenshots to catch fake logos, hidden senders, or suspicious attachments.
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
            <label
              htmlFor="email-sender"
              className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
            >
              Sender Information <span className="text-[#A1A1AA]">(recommended)</span>
            </label>
            <input
              id="email-sender"
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="e.g. Support <help@fake-bank.xyz>"
              className="pb-input"
            />
          </div>
          <div>
            <label
              htmlFor="email-subject"
              className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
            >
              Email Subject <span className="text-[#A1A1AA]">(optional)</span>
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Urgent Action Required: Verify Account"
              className="pb-input"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email-body"
            className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
          >
            Email Content{' '}
            {screenshots.length > 0 && (
              <span className="text-[#A1A1AA]">(optional when screenshot attached)</span>
            )}
          </label>
          <textarea
            id="email-body"
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Paste the email text here, or attach email screenshots below…"
            className="pb-input resize-y"
          />
          <div className="mt-1.5 text-right font-mono text-[11px] text-[#A1A1AA]">
            {body.length} / 10000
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
          helperText="Attach up to 3 screenshots showing email headers, branding, buttons, or attachment cards."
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
                ? 'Analyze Email & Screenshots'
                : 'Analyze Email'}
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
              ? 'Running OCR & visual email inspection…'
              : 'Inspecting email headers and wording…'
          }
          subtitle={
            screenshots.length > 0
              ? 'Checking headers, brand spoofing, button text, and typed vs screenshot mismatches.'
              : 'Checking for sender spoofing, fake urgency, and credential-harvesting lures.'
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
