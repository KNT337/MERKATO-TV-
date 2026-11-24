import { AlertCircle, ArrowLeft, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import React, { useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAdminAuth } from '../context/AdminAuthContext';

export const AdminLoginPage: React.FC = () => {
  const { authStatus, authChecking, login, claimOwner, theme, toggleTheme } = useAdminAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsSetup = Boolean(authStatus?.needsInitialSetup);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (needsSetup) {
        if (!name.trim() || !email.trim() || password.length < 8) {
          setError('Please enter owner name, valid email, and a password of at least 8 characters.');
          setSubmitting(false);
          return;
        }
        const res = await claimOwner(name.trim(), email.trim(), password);
        if (!res.ok) setError(res.error || 'Unable to create Owner account.');
      } else {
        if (!password.trim()) {
          setError('Administrator credentials are required.');
          setSubmitting(false);
          return;
        }
        const res = await login(email.trim(), password);
        if (!res.ok) setError(res.error || 'Invalid credentials.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F8FA] dark:bg-[#0B1522] px-4 py-8">
      {/* Top Bar */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172D45] hover:text-[#E87500] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Merkato TV Storefront</span>
        </a>

        <button
          type="button"
          onClick={toggleTheme}
          className="h-8 px-2.5 rounded-lg border border-[#E8EBF0] bg-white text-xs font-semibold text-[#172D45] flex items-center gap-1.5 cursor-pointer"
        >
          {theme === 'night' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#F7941D]" />
              <span>Day</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#F7941D]" />
              <span>Night</span>
            </>
          )}
        </button>
      </div>

      {/* Main Card */}
      <div className="max-w-md w-full mx-auto my-8 bg-white rounded-2xl border border-[#E8EBF0] shadow-sm overflow-hidden">
        <div className="bg-[#172D45] px-6 py-6 text-white">
          <BrandLogo variant="dark" compact />
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#F7941D] uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" />
            <span>{needsSetup ? 'First-Run Owner Setup' : 'Private Administrator Access'}</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-white">
            {needsSetup ? 'Initialize Owner / Super Admin' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="mt-1 text-xs text-white/75">
            {needsSetup
              ? 'No Owner / Super Admin exists in the database yet. Claim the primary owner account below.'
              : 'Customer storefront accounts cannot access the Admin Control Center. Sign in with an authorized staff account.'}
          </p>
        </div>

        <div className="p-6">
          {authChecking ? (
            <div className="py-10 text-center text-sm text-[#6B7280]">
              Verifying server authentication status...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {needsSetup && (
                <div>
                  <label htmlFor="admin-name" className="block text-xs font-semibold text-[#172D45] mb-1.5">
                    Owner Full Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Dawit Bekele"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-[#172D45] mb-1.5">
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required={!authStatus?.envPasscodeConfigured}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@merkatotv.et"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#172D45] mb-1.5">
                  {needsSetup ? 'Owner Password (min 8 chars)' : 'Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : needsSetup
                    ? 'Create Owner Account & Enter Dashboard'
                    : 'Sign In to Admin Portal'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-center text-xs text-[#6B7280]">
        Merkato TV Shopping &middot; Separate Staff Portal &middot; Protected by Server &amp; Database RBAC
      </p>
    </div>
  );
};
