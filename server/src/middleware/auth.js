import { createUserSupabaseClient, supabasePublic } from '../config/supabase.js';
import { env } from '../config/env.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

/**
 * Optional authentication middleware.
 * Used on analyzer routes so guests can try scans while signed-in users
 * automatically have results saved to their RLS-protected history.
 */
export async function optionalAuth(req, _res, next) {
  req.user = null;
  req.supabase = null;

  const token = extractBearerToken(req);
  if (!token || !supabasePublic) {
    return next();
  }

  try {
    const { data, error } = await supabasePublic.auth.getUser(token);
    if (!error && data?.user) {
      req.user = data.user;
      req.supabase = createUserSupabaseClient(token);
    }
  } catch {
    // Do not block guest analysis if token check fails transiently
  }

  return next();
}

/**
 * Strict authentication middleware for protected routes (/api/history).
 */
export async function requireAuth(req, res, next) {
  if (!env.isSupabaseConfigured || !supabasePublic) {
    return res.status(503).json({
      error: 'Authentication service is not configured on the server.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
  }

  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to continue.',
      code: 'MISSING_TOKEN',
    });
  }

  try {
    const { data, error } = await supabasePublic.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({
        error: 'Invalid or expired session. Please sign in again.',
        code: 'INVALID_TOKEN',
      });
    }

    req.user = data.user;
    req.supabase = createUserSupabaseClient(token);
    return next();
  } catch {
    return res.status(401).json({
      error: 'Could not verify authentication token.',
      code: 'AUTH_ERROR',
    });
  }
}
