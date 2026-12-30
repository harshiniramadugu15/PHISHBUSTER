-- =============================================================================
-- PhishBuster - Initial Supabase Schema & Row Level Security (RLS)
-- =============================================================================
-- Run this script in your Supabase project's SQL Editor (or via Supabase CLI).
-- Safe to re-run (uses IF NOT EXISTS / DROP POLICY IF EXISTS).

-- 1. Main table storing each user's phishing & safety analyses
-- (gen_random_uuid() is built into Postgres 13+, no public extension needed)
CREATE TABLE IF NOT EXISTS public.analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    module TEXT NOT NULL CHECK (module IN ('message', 'email', 'url', 'advisor')),
    input_preview TEXT NOT NULL CHECK (char_length(input_preview) BETWEEN 1 AND 500),
    risk_level TEXT NOT NULL CHECK (risk_level IN ('HIGH', 'MEDIUM', 'LOW', 'INCONCLUSIVE')),
    risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
    summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 1 AND 2000),
    result_json JSONB NOT NULL CHECK (
        jsonb_typeof(result_json) = 'object'
        AND pg_column_size(result_json) <= 32768
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Helpful indexes for fast user-scoped history queries
CREATE INDEX IF NOT EXISTS idx_analyses_user_created
    ON public.analyses (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analyses_user_module
    ON public.analyses (user_id, module);

CREATE INDEX IF NOT EXISTS idx_analyses_user_risk
    ON public.analyses (user_id, risk_level);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- 5. Strict user-scoped policies (uses (select auth.uid()) for initPlan caching)
-- Users can only read their own analyses
DROP POLICY IF EXISTS "Users can view own analyses" ON public.analyses;
CREATE POLICY "Users can view own analyses"
    ON public.analyses
    FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = user_id);

-- Users can only insert rows belonging to themselves
DROP POLICY IF EXISTS "Users can insert own analyses" ON public.analyses;
CREATE POLICY "Users can insert own analyses"
    ON public.analyses
    FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

-- Users can only delete their own analyses
DROP POLICY IF EXISTS "Users can delete own analyses" ON public.analyses;
CREATE POLICY "Users can delete own analyses"
    ON public.analyses
    FOR DELETE
    TO authenticated
    USING ((select auth.uid()) = user_id);

-- 5. Revoke all default privileges explicitly, then grant minimum needed
REVOKE ALL ON public.analyses FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.analyses TO authenticated;
