import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { parseOptionalScreenshots } from '../middleware/upload.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  advisorRequestSchema,
  advisorWithScreenshotSchema,
} from '../schemas/analysisSchemas.js';
import { getSafetyAdvice } from '../services/geminiService.js';
import { processScreenshots } from '../services/screenshotService.js';
import { saveAnalysisRecord } from './history.js';

const router = Router();

/**
 * Normalizes actionsTaken sent via multipart FormData (JSON string or repeated field).
 */
function normalizeAdvisorBody(body = {}) {
  const next = { ...body };
  if (typeof next.actionsTaken === 'string') {
    const trimmed = next.actionsTaken.trim();
    if (!trimmed) {
      next.actionsTaken = [];
    } else if (trimmed.startsWith('[')) {
      try {
        next.actionsTaken = JSON.parse(trimmed);
      } catch {
        next.actionsTaken = [];
      }
    } else {
      next.actionsTaken = [trimmed];
    }
  }
  return next;
}

/**
 * POST /api/advisor/recommend
 */
router.post(
  '/recommend',
  aiLimiter,
  optionalAuth,
  parseOptionalScreenshots(3),
  async (req, res, next) => {
    try {
      const hasFiles = Array.isArray(req.screenshots) && req.screenshots.length > 0;
      const normalized = normalizeAdvisorBody(req.body || {});
      const input = hasFiles
        ? advisorWithScreenshotSchema.parse(normalized)
        : advisorRequestSchema.parse(normalized);

      if (!hasFiles && (!input.scenario || input.scenario.length < 10)) {
        throw new AppError(
          'Please describe what happened (at least 10 characters) or attach a screenshot.',
          400,
          'VALIDATION_ERROR'
        );
      }

      const screenshotData = hasFiles ? await processScreenshots(req.screenshots) : null;
      const result = await getSafetyAdvice({
        ...input,
        screenshotData,
      });

      const enrichedResult = hasFiles
        ? { ...result, screenshot_meta: screenshotData.publicMeta }
        : result;

      const preview =
        input.scenario ||
        `[Adviser screenshot scan: ${screenshotData?.publicMeta?.length || 1} image(s)]`;

      const savedRecord = await saveAnalysisRecord(req, {
        module: 'advisor',
        inputPreview: preview,
        result: enrichedResult,
      });

      return res.status(200).json({
        module: 'advisor',
        result: enrichedResult,
        screenshot_meta: screenshotData?.publicMeta || [],
        analysis_mode: hasFiles ? (input.scenario ? 'combined' : 'screenshot') : 'text',
        saved: Boolean(savedRecord),
        record_id: savedRecord?.id || null,
        created_at: savedRecord?.created_at || new Date().toISOString(),
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
