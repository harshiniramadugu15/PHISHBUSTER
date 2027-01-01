import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const isPlaceholder = (value) => {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return (
    normalized === '' ||
    normalized.includes('your_gemini_api_key') ||
    normalized.includes('your-project-ref') ||
    normalized.includes('your_supabase_anon_key') ||
    normalized.includes('your_supabase_publishable_key')
  );
};

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_PUBLISHABLE_KEY: z.string().optional().default(''),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
  AI_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(25),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

const isValidHttpUrl = (val) => {
  try {
    const url = new URL(val);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

export const allowedOrigins = raw.CLIENT_URL.split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Prefer modern publishable key (sb_publishable_...) with legacy anon key fallback
const supabasePublicKey = !isPlaceholder(raw.SUPABASE_PUBLISHABLE_KEY)
  ? raw.SUPABASE_PUBLISHABLE_KEY
  : raw.SUPABASE_ANON_KEY;

export const env = {
  ...raw,
  SUPABASE_PUBLIC_KEY: supabasePublicKey,
  isProduction: raw.NODE_ENV === 'production',
  isGeminiConfigured: !isPlaceholder(raw.GEMINI_API_KEY),
  isSupabaseConfigured:
    !isPlaceholder(raw.SUPABASE_URL) &&
    isValidHttpUrl(raw.SUPABASE_URL) &&
    !isPlaceholder(supabasePublicKey),
  isSupabaseAdminConfigured:
    !isPlaceholder(raw.SUPABASE_URL) &&
    isValidHttpUrl(raw.SUPABASE_URL) &&
    !isPlaceholder(raw.SUPABASE_SERVICE_ROLE_KEY),
};
