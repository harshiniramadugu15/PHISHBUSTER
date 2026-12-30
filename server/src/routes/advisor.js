import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { advisorRequestSchema } from '../schemas/analysisSchemas.js';
import { getSafetyAdvice } from '../services/geminiService.js';
import { saveAnalysisRecord } from './history.js';

const router = Router();

/**
 * POST /api/advisor/recommend
 */
router.post('/recommend', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const input = advisorRequestSchema.parse(req.body);
    const result = await getSafetyAdvice(input);

    const savedRecord = await saveAnalysisRecord(req, {
      module: 'advisor',
      inputPreview: input.scenario,
      result,
    });

    return res.status(200).json({
      module: 'advisor',
      result,
      saved: Boolean(savedRecord),
      record_id: savedRecord?.id || null,
      created_at: savedRecord?.created_at || new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
