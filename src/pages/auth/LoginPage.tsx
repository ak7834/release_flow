import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, User } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { BrandMark } from '../../components/common/BrandMark';
import { DEMO_ACCOUNTS } from '../../data/seedData';
import type { UserRole } from '../../types/releaseflow.types';

interface LoginPageProps {
  initialMode?: 'signin' | 'signup';
  initialRole?: UserRole;
  onBackToWebsite: () => void;
}

export function LoginPage({
  initialMode = 'signin',
  initialRole = 'ROLE_USER',
  onBackToWebsite,
}: LoginPageProps) {
  const { loginWithGoogle, registerWithEmail, loginWithEmail, errorBanner, clearError } =
    useWorkspace();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const res = await registerWithEmail({
          displayName,
          email,
          password,
          role: selectedRole,
        });
        if (!res.ok) setFormError(res.error || 'Unable to register account.');
      } else {
        const res = await loginWithEmail({ email, password });
        if (!res.ok) setFormError(res.error || 'Unable to sign in.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Clean Minimal Top Bar */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-8 h-8" tone="blue" />
            <span className="font-display text-base font-bold text-slate-900 tracking-tight">
              Shipmark
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToWebsite}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </button>
        </div>
      </header>

      {/* Centered Auth Card + Compact Demo ID & Password Reference */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-12">
        <div className="w-full max-w-[440px] space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 sm:p-8">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setFormError('');
                }}
                className={`py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setFormError('');
                }}
                className={`py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {mode === 'signin'
                  ? 'Enter your Demo ID or email and password to continue.'
                  : 'Register with Google / Gmail or email to start your 2-day free demo.'}
              </p>
            </div>

            {(errorBanner || formError) && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start justify-between gap-3">
                <p className="text-xs text-red-800 leading-relaxed">{formError || errorBanner}</p>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    clearError();
                  }}
                  className="text-xs font-semibold text-red-700 hover:text-red-900 shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Primary Google / Gmail Auth */}
            <button
              type="button"
              onClick={() => loginWithGoogle(mode === 'signup' ? selectedRole : undefined)}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 text-sm font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              {mode === 'signin' ? 'Continue with Google / Gmail' : 'Sign up with Google / Gmail'}
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">
                {mode === 'signin' ? 'or with Demo ID / Email' : 'or with email'}
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g., Rohan Sharma"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {mode === 'signin' ? 'Demo ID or Email' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type={mode === 'signup' ? 'email' : 'text'}
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={mode === 'signin' ? 'SM-ADMIN-01 or you@company.com' : 'you@company.com'}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'signup' ? 'Create password (min. 6 characters)' : 'Enter password'
                    }
                    className="w-full pl-10 pr-12 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Starting Interface
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { role: 'ROLE_USER', label: 'User', desc: 'Engineer' },
                        { role: 'ROLE_MANAGER', label: 'Manager', desc: 'QA & Ops' },
                        { role: 'ROLE_ADMIN', label: 'Admin', desc: 'Control' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => setSelectedRole(opt.role)}
                        className={`p-2.5 text-left rounded-xl border transition-colors cursor-pointer ${
                          selectedRole === opt.role
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50 transition-colors cursor-pointer mt-1"
              >
                {submitting
                  ? mode === 'signin'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              {mode === 'signin' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setFormError('');
                    }}
                    className="font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    Create account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setFormError('');
                    }}
                    className="font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Minimal Demo ID & Password Reference Only */}
          {mode === 'signin' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/80 flex items-center gap-2 text-xs font-semibold text-slate-700">
                <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                Demo ID &amp; Password
              </div>
              <div className="divide-y divide-slate-100">
                {DEMO_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.demoId}
                    className="px-4 py-2.5 grid grid-cols-3 items-center gap-2 text-xs"
                  >
                    <span className="font-semibold text-slate-700">
                      {acc.portalLabel.replace(' Interface', '')}
                    </span>
                    <span className="font-mono font-semibold text-blue-700 select-all">
                      {acc.demoId}
                    </span>
                    <span className="font-mono text-slate-900 text-right select-all">
                      {acc.password}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
