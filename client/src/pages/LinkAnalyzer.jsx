import { useState } from 'react';
import { z } from 'zod';
import { Link2, Sparkles, AlertCircle, RotateCcw, Lock } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';

const formSchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, 'Please enter a URL to analyze.')
    .max(2048, 'URL is too long.'),
  context: z.string().max(1000),
});

const SAMPLES = [
  {
    label: 'Lookalike PayPal URL',
    url: 'http://secure-login.paypal.com.verify-account-now.xyz/update?session=9823',
    context: 'Received via SMS claiming my PayPal account was restricted.',
  },
  {
    label: 'Raw IP Address Login',
    url: 'http://185.220.101.44:8080/bank/otp-verify.html',
    context: 'Sent in a WhatsApp group promising an electricity bill refund.',
  },
  {
    label: 'Shortened + Context',
    url: 'https://bit.ly/3xFakeDemo',
    context: 'Unknown sender texted that a parcel could not be delivered.',
  },
];

export default function LinkAnalyzer() {
  const [url, setUrl] = useState('');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  function loadSample(sample) {
    setUrl(sample.url);
    setContext(sample.context);
    setError('');
    setResponse(null);
  }

  function handleReset() {
    setUrl('');
    setContext('');
    setError('');
    setResponse(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResponse(null);

    const parsed = formSchema.safeParse({ url, context });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please enter a valid URL.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.analyzeUrl(parsed.data);
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not analyze link.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <Link2 className="h-3.5 w-3.5" />
          Suspicious Link Analyzer
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Check a link before you click
        </h1>
        <p className="text-sm text-slate-400">
          Combines deterministic static pattern checks with Gemini AI explanations.
        </p>
      </div>

      {/* Static-only guarantee banner */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-100">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
        <span>
          <strong>Safe Static Inspection:</strong> PhishBuster only reads the text of the URL. Our
          servers <strong>never open, ping, or download</strong> anything from submitted links.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Try an example:</span>
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => loadSample(sample)}
            className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/50 hover:text-amber-200"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="pb-card space-y-5 p-6">
        <div>
          <label htmlFor="url-input" className="mb-1.5 block text-xs font-medium text-slate-300">
            Suspicious URL / Web Link
          </label>
          <input
            id="url-input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="e.g. http://verify-bank-login.xyz/account"
            className="pb-input font-mono text-xs sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="url-context" className="mb-1.5 block text-xs font-medium text-slate-300">
            Where did you receive this link? <span className="text-slate-500">(optional)</span>
          </label>
          <input
            id="url-context"
            type="text"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. In an SMS claiming my delivery is on hold"
            className="pb-input"
          />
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
            {loading ? 'Inspecting…' : 'Analyze Link Safely'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading} className="pb-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>
      </form>

      {loading && (
        <LoadingScanner
          title="Running static URL heuristics + AI review…"
          subtitle="Checking domain structure, brand lookalikes, risky TLDs, and obfuscation patterns."
        />
      )}

      {response && (
        <AnalysisResultCard
          result={response.result}
          heuristics={response.heuristics}
          saved={response.saved}
          mode="analysis"
        />
      )}
    </div>
  );
}
