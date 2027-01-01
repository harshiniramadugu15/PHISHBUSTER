import { useCallback, useEffect, useState } from 'react';
import {
  History,
  Trash2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  Filter,
} from 'lucide-react';
import { api } from '../lib/api.js';
import RiskBadge from '../components/RiskBadge.jsx';
import AnalysisResultCard from '../components/AnalysisResultCard.jsx';

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getHistory({
        module: moduleFilter || undefined,
        risk: riskFilter || undefined,
        limit: 50,
      });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Could not load scan history.');
    } finally {
      setLoading(false);
    }
  }, [moduleFilter, riskFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleDelete(id) {
    setDeletingId(id);
    setError('');
    try {
      await api.deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      setError(err.message || 'Could not delete record.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#F59E0B]">
            // Titanium Ledger
          </p>
          <h1 className="metallic-text mt-1 flex items-center gap-2.5 font-cyber text-2xl font-bold tracking-wide sm:text-3xl">
            <History className="h-7 w-7 text-[#F59E0B]" />
            Scan History
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Private to your account via Supabase Row Level Security.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-[#A1A1AA]" />
          <select
            aria-label="Filter by module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border border-[#D9DEE5]/15 bg-[#1B1F23] px-3 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#F59E0B]"
          >
            <option value="">All modules</option>
            <option value="message">Messages</option>
            <option value="email">Emails</option>
            <option value="url">Links</option>
            <option value="advisor">Adviser</option>
          </select>

          <select
            aria-label="Filter by risk level"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="rounded-xl border border-[#D9DEE5]/15 bg-[#1B1F23] px-3 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#F59E0B]"
          >
            <option value="">All risk levels</option>
            <option value="HIGH">High Risk</option>
            <option value="MEDIUM">Suspicious</option>
            <option value="LOW">Safe</option>
            <option value="INCONCLUSIVE">Info / Unclear</option>
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3.5 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="pb-card flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#FFC857]" />
        </div>
      ) : items.length === 0 ? (
        <div className="pb-card p-10 text-center">
          <p className="font-display text-sm font-semibold text-[#FFFFFF]">
            No scans match your view yet.
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Run a message, email, link, or adviser check to build your private scan history.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div key={item.id} className="pb-card overflow-hidden">
                <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#FFC857]">
                        {item.module}
                      </span>
                      <RiskBadge level={item.risk_level} size="sm" />
                      <span className="text-[11px] text-[#A1A1AA]">
                        {new Date(item.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-2 truncate font-mono text-xs text-[#FFFFFF]">
                      {item.input_preview}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#A1A1AA]">{item.summary}</p>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#D9DEE5]/20 bg-[#1B1F23] px-3 py-1.5 text-xs text-[#D9DEE5] transition hover:border-[#F59E0B]/55 hover:text-[#FFC857]"
                    >
                      {isExpanded ? (
                        <>
                          Hide <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Details <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      aria-label="Delete scan record"
                      className="inline-flex items-center justify-center rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-1.5 text-[#FCA5A5] transition hover:bg-[#EF4444]/20 disabled:opacity-50"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && item.result_json && (
                  <div className="border-t border-white/10 bg-[#111315]/70 p-4">
                    <AnalysisResultCard
                      result={item.result_json}
                      heuristics={item.result_json?.heuristics}
                      saved
                      mode={item.module === 'advisor' ? 'advisor' : 'analysis'}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
