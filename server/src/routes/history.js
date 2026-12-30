import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { historyIdParamSchema } from '../schemas/analysisSchemas.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const VALID_MODULES = new Set(['message', 'email', 'url', 'advisor']);
const VALID_RISKS = new Set(['HIGH', 'MEDIUM', 'LOW', 'INCONCLUSIVE']);

/**
 * Helper used by analyzer and advisor routes to persist results
 * for authenticated users under PostgreSQL Row Level Security (RLS).
 */
export async function saveAnalysisRecord(req, { module, inputPreview, result }) {
  if (!req.user || !req.supabase) {
    return null;
  }

  const safePreview = String(inputPreview || '').trim().slice(0, 220);

  try {
    const { data, error } = await req.supabase
      .from('analyses')
      .insert({
        user_id: req.user.id,
        module,
        input_preview: safePreview || `${module} scan`,
        risk_level: result.risk_level,
        risk_score: result.risk_score ?? null,
        summary: result.summary,
        result_json: result,
      })
      .select('id, created_at')
      .single();

    if (error) {
      console.warn('[PhishBuster History] Save skipped:', error.message);
      return null;
    }

    return data;
  } catch (err) {
    console.warn('[PhishBuster History] Unexpected save error:', err?.message);
    return null;
  }
}

/**
 * GET /api/history
 * Returns only the authenticated user's analyses (enforced by RLS + user_id filter).
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { module: moduleFilter, risk: riskFilter, limit: rawLimit } = req.query;
    const limit = Math.min(100, Math.max(1, Number.parseInt(rawLimit, 10) || 50));

    let query = req.supabase
      .from('analyses')
      .select('id, module, input_preview, risk_level, risk_score, summary, result_json, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (typeof moduleFilter === 'string' && VALID_MODULES.has(moduleFilter)) {
      query = query.eq('module', moduleFilter);
    }

    if (typeof riskFilter === 'string' && VALID_RISKS.has(riskFilter.toUpperCase())) {
      query = query.eq('risk_level', riskFilter.toUpperCase());
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError('Could not load your scan history. Ensure the Supabase migration has been run.', 500, 'HISTORY_FETCH_FAILED');
    }

    return res.status(200).json({
      items: data || [],
      count: (data || []).length,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/history/:id
 * Deletes a single history item owned by the authenticated user.
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = historyIdParamSchema.parse(req.params);

    const { data, error } = await req.supabase
      .from('analyses')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select('id')
      .maybeSingle();

    if (error) {
      throw new AppError('Could not delete the scan record.', 500, 'HISTORY_DELETE_FAILED');
    }

    if (!data) {
      throw new AppError('Scan record not found or you do not have permission to delete it.', 404, 'RECORD_NOT_FOUND');
    }

    return res.status(200).json({
      deleted: true,
      id: data.id,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
