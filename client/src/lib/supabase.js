import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
// Prefer modern publishable key (sb_publishable_...) with legacy anon key fallback
const supabasePublicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  '';

const isPlaceholder = (value) => {
  if (!value) return true;
  const lower = value.trim().toLowerCase();
  return (
    lower === '' ||
    lower.includes('your-project-ref') ||
    lower.includes('your_supabase_anon_key') ||
    lower.includes('your_supabase_publishable_key')
  );
};

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured =
  !isPlaceholder(supabaseUrl) &&
  isValidHttpUrl(supabaseUrl) &&
  !isPlaceholder(supabasePublicKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublicKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
