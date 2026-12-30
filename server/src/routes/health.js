import { Router } from 'express';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'PhishBuster API',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    services: {
      gemini: env.isGeminiConfigured ? 'configured' : 'missing_api_key',
      supabase: env.isSupabaseConfigured ? 'configured' : 'missing_config',
      model: env.GEMINI_MODEL,
    },
  });
});

export default router;
