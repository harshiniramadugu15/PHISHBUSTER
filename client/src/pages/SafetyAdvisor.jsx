import { useState } from 'react';
import { z } from 'zod';
import { LifeBuoy, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';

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

const formSchema = z.object({
  scenario: z
    .string()
    .trim()
    .min(10, 'Please describe what happened in at least 10 characters.')
    .max(4000, 'Description must be 4,000 characters or fewer.'),
});

export default function SafetyAdvisor() {
  const [scenario, setScenario] = useState('');
  const [actionsTaken, setActionsTaken] = useState([]);
  const [deviceType, setDeviceType] = useState('android');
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
    setError('');
    setResponse(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResponse(null);

    const parsed = formSchema.safeParse({ scenario });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your description.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.getSafetyAdvice({
        scenario: parsed.data.scenario,
        actionsTaken,
        deviceType,
      });
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not generate safety advice.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300">
          <LifeBuoy className="h-3.5 w-3.5" />
          Safety Advisor
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Already clicked or replied? Stay calm.
        </h1>
        <p className="text-sm text-slate-400">
          Tell us what happened and PhishBuster will give you a clear, prioritized action plan to
          protect your accounts and device.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Try an example:</span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => loadSample(sample)}
            className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-rose-500/50 hover:text-rose-200"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="pb-card space-y-5 p-6">
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-300">
            What happened already? <span className="text-slate-500">(select any that apply)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {ACTIONS.map((action) => {
              const selected = actionsTaken.includes(action.id);
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => toggleAction(action.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    selected
                      ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700/80 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {action.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-w-xs">
          <label htmlFor="device-type" className="mb-1.5 block text-xs font-medium text-slate-300">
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
          <label htmlFor="scenario" className="mb-1.5 block text-xs font-medium text-slate-300">
            Describe what happened
          </label>
          <textarea
            id="scenario"
            rows={5}
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            placeholder="Never paste real passwords, OTP codes, or card numbers. Just describe the situation briefly…"
            className="pb-input resize-y"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Privacy tip: Do not include real passwords, bank PINs, or full card numbers.
          </p>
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
            {loading ? 'Preparing Plan…' : 'Get Safety Checklist'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading} className="pb-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>
      </form>

      {loading && (
        <LoadingScanner
          title="Building your recovery checklist…"
          subtitle="Prioritizing immediate account protection steps tailored to your device."
        />
      )}

      {response && (
        <AnalysisResultCard result={response.result} saved={response.saved} mode="advisor" />
      )}
    </div>
  );
}
