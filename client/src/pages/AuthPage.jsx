import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { z } from 'zod';
import { ShieldCheck, AlertCircle, CheckCircle2, Loader2, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const authSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters long.'),
});

function getSafeRedirectPath(rawPath) {
  if (typeof rawPath !== 'string') return '/dashboard';
  if (!rawPath.startsWith('/') || rawPath.startsWith('//')) return '/dashboard';
  return rawPath;
}

export default function AuthPage() {
  const { signIn, signUp, sendPasswordReset, isAuthenticated, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = location.state?.from;
  const redirectTo = getSafeRedirectPath(redirectFrom);

  const [mode, setMode] = useState('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    const parsed = authSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your credentials.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signIn(parsed.data);
        navigate(redirectTo, { replace: true });
      } else {
        const result = await signUp({ ...parsed.data, fullName: fullName.trim() });
        if (result?.session) {
          navigate(redirectTo, { replace: true });
        } else {
          setNotice(
            'Account created! Please check your email inbox to confirm your address before signing in.'
          );
          setMode('signin');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset() {
    setError('');
    setNotice('');
    const emailCheck = z.string().trim().email().safeParse(email);
    if (!emailCheck.success) {
      setError('Enter your email address above first, then click "Forgot password?".');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordReset(emailCheck.data);
      setNotice('If an account exists for that email, a password reset link has been sent.');
    } catch (err) {
      setError(err.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="pb-card p-7 sm:p-8">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 ring-1 ring-cyan-400/40">
            <ShieldCheck className="h-6 w-6 text-cyan-300" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white">
            {mode === 'signin' ? 'Sign in to PhishBuster' : 'Create your account'}
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Save your scan history privately with Supabase Row Level Security.
          </p>
        </div>

        {redirectFrom && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs text-cyan-100">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            <span>Please sign in to access your protected page ({redirectTo}).</span>
          </div>
        )}

        {!isSupabaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Supabase isn’t configured yet. Add <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
              and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code className="font-mono">client/.env</code> to enable sign-in and history.
            </span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
              setNotice('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'signin'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setNotice('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'signup'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium text-slate-300">
                Full Name <span className="text-slate-500">(optional)</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Johnson"
                className="pb-input"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="pb-input"
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="block text-xs font-medium text-slate-300">
                Password
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={loading || !isSupabaseConfigured}
                  className="text-[11px] font-medium text-cyan-300 hover:text-cyan-200 disabled:opacity-50"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <input
              id="password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="pb-input"
              required
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{notice}</span>
            </div>
          )}

          <button type="submit" disabled={loading || !isSupabaseConfigured} className="pb-btn-primary w-full py-3">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
