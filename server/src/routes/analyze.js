import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import {
  messageAnalysisSchema,
  emailAnalysisSchema,
  urlAnalysisSchema,
} from '../schemas/analysisSchemas.js';
import {
  analyzeMessage,
  analyzeEmail,
  analyzeUrl,
} from '../services/geminiService.js';
import { analyzeUrlHeuristics } from '../services/urlHeuristics.js';
import { saveAnalysisRecord } from './history.js';

const router = Router();

/**
 * POST /api/analyze/message
 */
router.post('/message', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const input = messageAnalysisSchema.parse(req.body);
    const result = await analyzeMessage(input);

    const savedRecord = await saveAnalysisRecord(req, {
      module: 'message',
      inputPreview: input.message,
      result,
    });

    return res.status(200).json({
      module: 'message',
      result,
      saved: Boolean(savedRecord),
      record_id: savedRecord?.id || null,
      created_at: savedRecord?.created_at || new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/analyze/email
 */
router.post('/email', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const input = emailAnalysisSchema.parse(req.body);
    const result = await analyzeEmail(input);

    const preview = [input.subject, input.sender, input.body]
      .filter(Boolean)
      .join(' — ');

    const savedRecord = await saveAnalysisRecord(req, {
      module: 'email',
      inputPreview: preview,
      result,
    });

    return res.status(200).json({
      module: 'email',
      result,
      saved: Boolean(savedRecord),
      record_id: savedRecord?.id || null,
      created_at: savedRecord?.created_at || new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/analyze/url
 * Safe static heuristic parsing + Gemini explanation. NEVER fetches the URL.
 */
router.post('/url', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const input = urlAnalysisSchema.parse(req.body);
    const heuristics = analyzeUrlHeuristics(input.url);
    const result = await analyzeUrl({
      url: input.url,
      context: input.context,
      heuristics,
    });

    const savedRecord = await saveAnalysisRecord(req, {
      module: 'url',
      inputPreview: input.url,
      result,
    });

    return res.status(200).json({
      module: 'url',
      result,
      heuristics,
      saved: Boolean(savedRecord),
      record_id: savedRecord?.id || null,
      created_at: savedRecord?.created_at || new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
