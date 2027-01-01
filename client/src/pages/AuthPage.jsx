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
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F59E0B]/45 bg-gradient-to-br from-[#F59E0B]/20 via-[#22272D] to-[#111315] shadow-glow-amber">
            <ShieldCheck className="h-6 w-6 text-[#FFC857]" />
          </span>
          <h1 className="metallic-text mt-4 font-cyber text-xl font-bold tracking-wide">
            {mode === 'signin' ? 'Sign in to PhishBuster' : 'Create Your Account'}
          </h1>
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            Save your scan history privately with Supabase Row Level Security.
          </p>
        </div>

        {redirectFrom && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#A855F7]/35 bg-[#A855F7]/10 p-3.5 text-xs text-[#E9D5FF]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C084FC]" />
            <span>Please sign in to access your protected page ({redirectTo}).</span>
          </div>
        )}

        {!isSupabaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FEF3C7]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC857]" />
            <span>
              Supabase isn’t configured yet. Add <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
              and <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
              <code className="font-mono">client/.env</code> to enable sign-in and history.
            </span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-[#D9DEE5]/15 bg-[#111315]/85 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
              setNotice('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'signin'
                ? 'bg-[#F59E0B]/20 text-[#FFC857] ring-1 ring-[#F59E0B]/45'
                : 'text-[#A1A1AA] hover:text-[#FFFFFF]'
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
                ? 'bg-[#F59E0B]/20 text-[#FFC857] ring-1 ring-[#F59E0B]/45'
                : 'text-[#A1A1AA] hover:text-[#FFFFFF]'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="fullName"
                className="mb-1.5 block text-xs font-medium text-[#D9DEE5]"
              >
                Full Name <span className="text-[#A1A1AA]">(optional)</span>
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
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-[#D9DEE5]">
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
              <label htmlFor="password" className="block text-xs font-medium text-[#D9DEE5]">
                Password
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={loading || !isSupabaseConfigured}
                  className="text-[11px] font-medium text-[#FFC857] hover:text-[#FFFFFF] disabled:opacity-50"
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
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-3 text-xs text-[#DCFCE7]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
              <span>{notice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isSupabaseConfigured}
            className="pb-btn-primary w-full py-3"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
