import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const AuthPage: React.FC = () => {
  const { user, signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword, loading, error, clearError } =
    useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);
  const [mode, setMode] = useState<'signin' | 'signup' | 'recovery'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setMessage(null);

    if (mode === 'recovery') {
      const ok = await resetPassword(email);
      if (ok) setMessage('Password reset link sent! Check your email inbox.');
      return;
    }

    if (mode === 'signup') {
      const ok = await signUpWithEmail(email, password, fullName);
      if (ok) setMessage('Account created! Check your email to verify, or sign in.');
      return;
    }

    const ok = await signInWithEmail(email, password);
    if (ok) navigate('/dashboard');
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#1C1B19] text-white overflow-hidden p-4 md:p-8">
      {/* Subtle animated architectural backdrop */}
      <div
        className="absolute inset-0 opacity-30 bg-cover bg-center scale-105 transition-transform duration-1000"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, rgba(212, 168, 83, 0.22), transparent 50%), radial-gradient(circle at 80% 70%, rgba(91, 123, 107, 0.25), transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-5xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left Hero */}
        <div className="md:col-span-6 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#D4A853]/20 border border-[#D4A853]/40 flex items-center justify-center">
              <Box className="w-5 h-5 text-[#D4A853]" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-white">StudioSpace AI</span>
              <p className="text-[11px] text-[#E8DFD2]/70">Your Room, Your Imagination</p>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight text-white">
            Design Smarter.
            <br />
            <span className="text-[#D4A853]">Live Better.</span>
          </h1>
          <p className="text-sm text-[#E8DFD2]/80 max-w-md leading-relaxed">
            AI-powered interior design for your dream home. Upload a photograph, get instant spatial
            analysis, and edit in Live Photo or 3D mode.
          </p>

          <div className="space-y-2.5 text-xs text-[#E8DFD2]/90">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4A853]" />
              <span>Upload your room photograph</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4A853]" />
              <span>Get AI spatial & Vastu suggestions</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4A853]" />
              <span>Edit in Live Photo or 3D Room Studio</span>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="md:col-span-6">
          <div className="bg-[#FAF8F5] text-[#1E293B] rounded-2xl p-6 md:p-8 shadow-2xl border border-[#E8DFD2] space-y-5">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-[#1E293B]">
                {mode === 'signin' && 'Welcome Back!'}
                {mode === 'signup' && 'Create Your Account'}
                {mode === 'recovery' && 'Reset Password'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'signin' && 'Sign in to continue to your design studio'}
                {mode === 'signup' && 'Start designing your rooms with AI'}
                {mode === 'recovery' && 'Enter your email to receive a reset link'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              {mode === 'signup' && (
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-white border border-[#E8DFD2] rounded-lg pl-9 pr-3 py-2.5 text-[#1E293B] focus:outline-none focus:border-[#5B7B6B]"
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-white border border-[#E8DFD2] rounded-lg pl-9 pr-3 py-2.5 text-[#1E293B] focus:outline-none focus:border-[#5B7B6B]"
                />
              </div>

              {mode !== 'recovery' && (
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-white border border-[#E8DFD2] rounded-lg pl-9 pr-9 py-2.5 text-[#1E293B] focus:outline-none focus:border-[#5B7B6B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}

              {error && <p className="text-rose-600 text-xs">{error}</p>}
              {message && <p className="text-emerald-700 text-xs">{message}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 disabled:opacity-50 text-white font-semibold transition-colors"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Send Reset Link'}
              </button>
            </form>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#E8DFD2]" />
              <span className="shrink mx-3 text-[11px] text-slate-400">or continue with</span>
              <div className="flex-grow border-t border-[#E8DFD2]" />
            </div>

            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={loading}
              className="w-full py-2.5 rounded-lg border border-[#E8DFD2] bg-white hover:bg-[#F3EFE8] text-xs font-medium text-[#1E293B] transition-colors"
            >
              Continue with Google
            </button>

            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 pt-1">
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setMessage(null);
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                }}
                className="hover:text-[#1E293B] font-medium"
              >
                {mode === 'signin' ? 'Create Account' : 'Back to Sign In'}
              </button>
              <span>|</span>
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setMessage(null);
                  setMode('recovery');
                }}
                className="hover:text-[#1E293B] font-medium"
              >
                Forgot Password?
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
