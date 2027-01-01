import { useState } from 'react';
import { z } from 'zod';
import { Link2, Sparkles, AlertCircle, RotateCcw, Lock } from 'lucide-react';
import { api } from '../lib/api.js';
import LoadingScanner from '../components/LoadingScanner.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';
import ScreenshotAttachment from '../components/ScreenshotAttachment.jsx';

const textOnlySchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, 'Please enter a URL to inspect or attach a screenshot.')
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
  const [screenshots, setScreenshots] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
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
      const parsed = textOnlySchema.safeParse({ url, context });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Please enter a valid URL.');
        return;
      }
    } else if (url.trim().length > 2048) {
      setError('URL is too long (maximum 2,048 characters).');
      return;
    }

    setLoading(true);
    setUploadProgress(hasScreenshots ? 8 : 0);
    setStatusLabel(hasScreenshots ? 'Validating screenshot(s)…' : '');
    try {
      const data = await api.analyzeUrl(
        { url: url.trim(), context: context.trim() },
        screenshots,
        (pct, label) => {
          setUploadProgress(pct);
          setStatusLabel(label);
        }
      );
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Could not analyze link.');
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
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D9DEE5]/30 bg-[#D9DEE5]/10 px-3.5 py-1 text-xs font-medium text-[#D9DEE5]">
          <Link2 className="h-3.5 w-3.5 text-[#FFC857]" />
          Link Safety Checker
        </div>
        <h1 className="metallic-text font-cyber text-2xl font-bold tracking-wide sm:text-3xl">
          Check Before You Click
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Combines deterministic static pattern checks with AI explanations — plus optional
          screenshot OCR to spot address-bar spoofing or fake login pages safely.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4 text-xs text-[#DCFCE7] backdrop-blur-md">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
        <span>
          <strong>Safe Static Inspection:</strong> PhishBuster only analyzes typed text and URLs
          extracted via OCR. Our servers <strong>never open, ping, or download</strong> anything
          from suspicious links.
        </span>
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
          <label
            htmlFor="url-input"
            className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
          >
            Suspicious URL / Web Link{' '}
            {screenshots.length > 0 && (
              <span className="text-[#A1A1AA]">(optional when screenshot attached)</span>
            )}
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
          <label
            htmlFor="url-context"
            className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
          >
            Where did you receive this link? <span className="text-[#A1A1AA]">(optional)</span>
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

        <ScreenshotAttachment
          files={screenshots}
          onChange={(next) => {
            setScreenshots(next);
            setUploadProgress(0);
            setStatusLabel('');
          }}
          maxFiles={2}
          disabled={loading}
          uploadProgress={uploadProgress}
          statusLabel={statusLabel}
          helperText="Attach up to 2 screenshots showing the link preview, browser address bar, or login popup."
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
              ? 'Inspecting…'
              : screenshots.length > 0
                ? 'Analyze Link & Screenshots'
                : 'Analyze Link'}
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
              ? 'Running static heuristics + screenshot OCR…'
              : 'Running static URL heuristics + AI review…'
          }
          subtitle={
            screenshots.length > 0
              ? 'Comparing typed URL with visible link text, domain branding, and extracted OCR URLs.'
              : 'Checking domain structure, brand lookalikes, risky TLDs, and obfuscation patterns.'
          }
        />
      )}

      {response && (
        <AnalysisResultCard
          result={response.result}
          heuristics={response.heuristics}
          screenshotMeta={response.screenshot_meta}
          saved={response.saved}
          mode="analysis"
        />
      )}
    </div>
  );
}
