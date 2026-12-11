import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Info, Lock, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MountainLogo } from '../../components/Brand/MountainLogo';
import { useCms } from '../CmsContext';
import { getDefaultDemoCredentials } from '../storage/localAuth';

export function AdminLogin() {
  const { draftBundle, login } = useCms();
  const demo = getDefaultDemoCredentials();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = login(identifier, password, rememberMe);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
    }
  };

  const fillDemo = () => {
    setIdentifier(demo.email);
    setPassword(demo.password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#DCEBFF] via-[#F2F7FF] to-[#FFFFFF] dark:from-[#040E21] dark:via-[#071A3A] dark:to-[#040E21] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-xl p-6 sm:p-8">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <MountainLogo variant="header" className="h-11 w-16 mb-2" />
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#071A3A] dark:text-white">
              Admin CMS Login
            </h1>
            <p className="text-xs font-semibold text-[#0878F9] dark:text-[#63AAFF] mt-1">
              {draftBundle.generalSettings.siteName} — Content Management
            </p>
            <p className="text-[11px] text-[#516382] dark:text-[#96AED6] mt-0.5">
              Future Subdomain Target: {draftBundle.generalSettings.adminSubdomainUrl}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-identifier"
                className="block text-xs font-semibold text-[#071A3A] dark:text-[#D1E0FA] mb-1.5"
              >
                Email or Username
              </label>
              <input
                id="admin-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="admin@salikramtimalsina.com.np or salikram"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9] focus:ring-2 focus:ring-[#0878F9]/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#071A3A] dark:text-[#D1E0FA] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter admin password"
                  className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9] focus:ring-2 focus:ring-[#0878F9]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-3 text-[#516382] dark:text-[#96AED6] hover:text-[#0878F9] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-2 text-[#172B4D] dark:text-[#CBD9F2] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#CFE0FB] text-[#0878F9] focus:ring-[#0878F9]"
                />
                <span>Remember me on this browser</span>
              </label>

              <button
                type="button"
                onClick={fillDemo}
                className="font-semibold text-[#0878F9] hover:underline cursor-pointer"
              >
                Fill Preview Login
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-[#0878F9] hover:bg-[#0665D4] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md shadow-[#0878F9]/25 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Signing In...' : 'Sign In to Admin CMS'}</span>
            </button>
          </form>

          {/* Local Demo Credentials Helper */}
          <div className="mt-5 rounded-xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-3.5 text-xs space-y-1">
            <p className="font-bold text-[#071A3A] dark:text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#0878F9]" />
              <span>Default Browser-Local Preview Credentials</span>
            </p>
            <p className="text-[#4A5E7E] dark:text-[#A5BBE0]">
              Email/User: <code className="font-mono">{demo.email}</code> (or{' '}
              <code className="font-mono">{demo.username}</code>)
            </p>
            <p className="text-[#4A5E7E] dark:text-[#A5BBE0]">
              Password: <code className="font-mono">{demo.password}</code> (editable in General Settings)
            </p>
          </div>
        </div>

        {/* Browser-Only Authentication Limitations Notice */}
        <div className="rounded-2xl bg-[#FFF8E6] dark:bg-[#2A2008] border border-[#FFE08A] dark:border-[#6B4E0C] p-4 text-xs text-[#5C4100] dark:text-[#FFD873] space-y-1.5 shadow-sm">
          <p className="font-bold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0 text-[#D99B00]" />
            <span>Browser-Only Authentication Notice</span>
          </p>
          <p className="leading-relaxed opacity-95">
            This CMS currently runs strictly in browser local storage and IndexedDB with no external
            backend or server authentication. Client-side login protects the local editing UI during
            preview and testing, but it does <strong>not</strong> provide production-grade security
            or cross-device syncing. Connect a verified server/auth backend before deploying live to{' '}
            <code className="font-mono">admin.salikramtimalsina.com.np</code>.
          </p>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071A3A] dark:text-[#CBD9F2] hover:text-[#0878F9]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
