import { useState } from 'react';
import { z } from 'zod';
import { MessageSquareWarning, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';

const formSchema = z.object({
  channel: z.enum(['sms', 'whatsapp', 'telegram', 'social_dm', 'other']),
  sender: z.string().max(200),
  message: z
    .string()
    .trim()
    .min(5, 'Please paste at least 5 characters of the message.')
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
    setError('');
    setResponse(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResponse(null);

    const parsed = formSchema.safeParse({ channel, sender, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid input.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.analyzeMessage(parsed.data);
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not analyze message.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <MessageSquareWarning className="h-3.5 w-3.5" />
          Message Scam Detector
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Check a suspicious SMS or chat message
        </h1>
        <p className="text-sm text-slate-400">
          Paste any text from SMS, WhatsApp, Telegram, or Instagram DMs. PhishBuster flags urgent
          threats, fake offers, and impersonation cues in plain English.
        </p>
      </div>

      {/* Quick Demo Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Try an example:</span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => loadSample(sample)}
            className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-200"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="pb-card space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="channel" className="mb-1.5 block text-xs font-medium text-slate-300">
              Platform / Channel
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
            <label htmlFor="sender" className="mb-1.5 block text-xs font-medium text-slate-300">
              Sender Name or Number <span className="text-slate-500">(optional)</span>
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
          <label htmlFor="message" className="mb-1.5 block text-xs font-medium text-slate-300">
            Suspicious Message Content
          </label>
          <textarea
            id="message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste the exact message you received here…"
            className="pb-input resize-y"
          />
          <div className="mt-1 text-right font-mono text-[11px] text-slate-500">
            {message.length} / 5000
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
            {loading ? 'Analyzing…' : 'Analyze Message'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading} className="pb-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>
      </form>

      {loading && (
        <LoadingScanner
          title="Scanning message for scam tactics…"
          subtitle="Looking for urgency cues, fake rewards, OTP traps, and impersonation."
        />
      )}

      {response && (
        <AnalysisResultCard result={response.result} saved={response.saved} mode="analysis" />
      )}
    </div>
  );
}
