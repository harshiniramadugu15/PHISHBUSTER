import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { parseOptionalScreenshots } from '../middleware/upload.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  messageAnalysisSchema,
  messageWithScreenshotSchema,
  emailAnalysisSchema,
  emailWithScreenshotSchema,
  urlAnalysisSchema,
  urlWithScreenshotSchema,
} from '../schemas/analysisSchemas.js';
import {
  analyzeMessage,
  analyzeEmail,
  analyzeUrl,
} from '../services/geminiService.js';
import { analyzeUrlHeuristics } from '../services/urlHeuristics.js';
import { processScreenshots } from '../services/screenshotService.js';
import { saveAnalysisRecord } from './history.js';

const router = Router();

/**
 * POST /api/analyze/message
 * Supports JSON (text-only) or multipart/form-data (text-only, screenshot-only, or combined).
 */
router.post(
  '/message',
  aiLimiter,
  optionalAuth,
  parseOptionalScreenshots(3),
  async (req, res, next) => {
    try {
      const hasFiles = Array.isArray(req.screenshots) && req.screenshots.length > 0;
      const input = hasFiles
        ? messageWithScreenshotSchema.parse(req.body || {})
        : messageAnalysisSchema.parse(req.body || {});

      if (!hasFiles && (!input.message || input.message.length < 5)) {
        throw new AppError(
          'Please enter at least 5 characters of the message or attach a screenshot.',
          400,
          'VALIDATION_ERROR'
        );
      }

      const screenshotData = hasFiles ? await processScreenshots(req.screenshots) : null;
      const result = await analyzeMessage({
        ...input,
        screenshotData,
      });

      const enrichedResult = hasFiles
        ? { ...result, screenshot_meta: screenshotData.publicMeta }
        : result;

      const preview =
        input.message ||
        `[Screenshot scan: ${screenshotData?.publicMeta?.length || 1} image(s)]`;

      const savedRecord = await saveAnalysisRecord(req, {
        module: 'message',
        inputPreview: preview,
        result: enrichedResult,
      });

      return res.status(200).json({
        module: 'message',
        result: enrichedResult,
        screenshot_meta: screenshotData?.publicMeta || [],
        analysis_mode: hasFiles ? (input.message ? 'combined' : 'screenshot') : 'text',
        saved: Boolean(savedRecord),
        record_id: savedRecord?.id || null,
        created_at: savedRecord?.created_at || new Date().toISOString(),
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * POST /api/analyze/email
 */
router.post(
  '/email',
  aiLimiter,
  optionalAuth,
  parseOptionalScreenshots(3),
  async (req, res, next) => {
    try {
      const hasFiles = Array.isArray(req.screenshots) && req.screenshots.length > 0;
      const input = hasFiles
        ? emailWithScreenshotSchema.parse(req.body || {})
        : emailAnalysisSchema.parse(req.body || {});

      if (!hasFiles && (!input.body || input.body.length < 10)) {
        throw new AppError(
          'Please enter at least 10 characters of the email body or attach a screenshot.',
          400,
          'VALIDATION_ERROR'
        );
      }

      const screenshotData = hasFiles ? await processScreenshots(req.screenshots) : null;
      const result = await analyzeEmail({
        ...input,
        screenshotData,
      });

      const enrichedResult = hasFiles
        ? { ...result, screenshot_meta: screenshotData.publicMeta }
        : result;

      const preview =
        [input.subject, input.sender, input.body].filter(Boolean).join(' — ') ||
        `[Email screenshot scan: ${screenshotData?.publicMeta?.length || 1} image(s)]`;

      const savedRecord = await saveAnalysisRecord(req, {
        module: 'email',
        inputPreview: preview,
        result: enrichedResult,
      });

      return res.status(200).json({
        module: 'email',
        result: enrichedResult,
        screenshot_meta: screenshotData?.publicMeta || [],
        analysis_mode: hasFiles ? (input.body ? 'combined' : 'screenshot') : 'text',
        saved: Boolean(savedRecord),
        record_id: savedRecord?.id || null,
        created_at: savedRecord?.created_at || new Date().toISOString(),
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * POST /api/analyze/url
 * Safe static heuristic parsing + Gemini (+ optional screenshots). NEVER fetches URLs.
 */
router.post(
  '/url',
  aiLimiter,
  optionalAuth,
  parseOptionalScreenshots(2),
  async (req, res, next) => {
    try {
      const hasFiles = Array.isArray(req.screenshots) && req.screenshots.length > 0;
      const input = hasFiles
        ? urlWithScreenshotSchema.parse(req.body || {})
        : urlAnalysisSchema.parse(req.body || {});

      if (!hasFiles && (!input.url || input.url.length < 4)) {
        throw new AppError(
          'Please enter a URL to inspect or attach a screenshot showing the link/page.',
          400,
          'VALIDATION_ERROR'
        );
      }

      const screenshotData = hasFiles ? await processScreenshots(req.screenshots) : null;

      // Use typed URL heuristics when entered, otherwise static heuristics of first OCR URL (if any)
      const heuristics = input.url
        ? analyzeUrlHeuristics(input.url)
        : screenshotData?.combinedStaticUrls?.[0]?.heuristics || null;

      const result = await analyzeUrl({
        url: input.url,
        context: input.context,
        heuristics,
        screenshotData,
      });

      const enrichedResult = hasFiles
        ? { ...result, screenshot_meta: screenshotData.publicMeta }
        : result;

      const preview =
        input.url ||
        screenshotData?.combinedStaticUrls?.[0]?.url ||
        `[URL screenshot scan: ${screenshotData?.publicMeta?.length || 1} image(s)]`;

      const savedRecord = await saveAnalysisRecord(req, {
        module: 'url',
        inputPreview: preview,
        result: enrichedResult,
      });

      return res.status(200).json({
        module: 'url',
        result: enrichedResult,
        heuristics,
        screenshot_meta: screenshotData?.publicMeta || [],
        analysis_mode: hasFiles ? (input.url ? 'combined' : 'screenshot') : 'text',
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
