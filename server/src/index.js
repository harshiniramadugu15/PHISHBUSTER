import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, allowedOrigins } from './config/env.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/health.js';
import analyzeRoutes from './routes/analyze.js';
import advisorRoutes from './routes/advisor.js';
import historyRoutes from './routes/history.js';

const app = express();

// Trust first proxy when deployed behind Render / reverse proxies
if (env.isProduction) {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet());

// Strict CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (curl, health checks) with no Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      if (!env.isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Parse JSON with safe payload size limit
app.use(express.json({ limit: '100kb' }));

// Global rate limit for /api/*
app.use('/api', generalLimiter);

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/advisor', advisorRoutes);
app.use('/api/history', historyRoutes);

// Helpful root endpoint
app.get('/', (_req, res) => {
  res.json({
    name: 'PhishBuster API',
    status: 'running',
    health: '/api/health',
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'API endpoint not found.',
    code: 'NOT_FOUND',
  });
});

// Global safe error handler
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`\nPhishBuster API running on http://localhost:${env.PORT}`);
  console.log(`  Environment : ${env.NODE_ENV}`);
  console.log(`  Gemini AI   : ${env.isGeminiConfigured ? `configured (${env.GEMINI_MODEL})` : 'NOT configured (add GEMINI_API_KEY in server/.env)'}`);
  console.log(`  Supabase    : ${env.isSupabaseConfigured ? 'configured' : 'NOT configured (add SUPABASE_URL & SUPABASE_PUBLISHABLE_KEY in server/.env)'}\n`);
});

export default app;
