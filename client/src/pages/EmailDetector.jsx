import { useState } from 'react';
import { z } from 'zod';
import { MailWarning, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';

const formSchema = z.object({
  sender: z.string().max(250),
  subject: z.string().max(300),
  body: z
    .string()
    .trim()
    .min(10, 'Please paste at least 10 characters of the email body.')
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
    setError('');
    setResponse(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResponse(null);

    const parsed = formSchema.safeParse({ sender, subject, body });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid input.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.analyzeEmail(parsed.data);
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not analyze email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <MailWarning className="h-3.5 w-3.5" />
          Email Phishing Detector
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Inspect a suspicious email
        </h1>
        <p className="text-sm text-slate-400">
          Include the sender address and subject line when available — mismatching display names
          and domains are one of the biggest phishing giveaways.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Try an example:</span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => loadSample(sample)}
            className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-200"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="pb-card space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email-sender" className="mb-1.5 block text-xs font-medium text-slate-300">
              Sender Email / Display Name <span className="text-slate-500">(recommended)</span>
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
            <label htmlFor="email-subject" className="mb-1.5 block text-xs font-medium text-slate-300">
              Subject Line <span className="text-slate-500">(optional)</span>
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
          <label htmlFor="email-body" className="mb-1.5 block text-xs font-medium text-slate-300">
            Email Body
          </label>
          <textarea
            id="email-body"
            rows={7}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Paste the email text here (remove any personal passwords or private info first)…"
            className="pb-input resize-y"
          />
          <div className="mt-1 text-right font-mono text-[11px] text-slate-500">
            {body.length} / 10000
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading} className="pb-btn-primary">
            <Sparkles className="h-4 w-4" />
            {loading ? 'Analyzing…' : 'Analyze Email'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading} className="pb-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>
      </form>

      {loading && (
        <LoadingScanner
          title="Inspecting email headers and wording…"
          subtitle="Checking for sender spoofing, fake urgency, and credential-harvesting lures."
        />
      )}

      {response && (
        <AnalysisResultCard result={response.result} saved={response.saved} mode="analysis" />
      )}
    </div>
  );
}
