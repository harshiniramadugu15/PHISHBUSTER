import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
};

/**
 * Public Supabase client used solely to verify incoming user JWTs.
 */
export const supabasePublic = env.isSupabaseConfigured
  ? createClient(env.SUPABASE_URL, env.SUPABASE_PUBLIC_KEY, clientOptions)
  : null;

/**
 * Optional admin client (only initialized when SUPABASE_SERVICE_ROLE_KEY is provided).
 * Prefer user-scoped clients below so PostgreSQL RLS enforces access control.
 */
export const supabaseAdmin = env.isSupabaseAdminConfigured
  ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, clientOptions)
  : null;

/**
 * Creates a user-scoped Supabase client carrying the user's verified Bearer JWT.
 * All queries run under PostgreSQL Row Level Security (RLS) as auth.uid().
 */
export function createUserSupabaseClient(accessToken) {
  if (!env.isSupabaseConfigured || !accessToken) {
    return null;
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLIC_KEY, {
    ...clientOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
