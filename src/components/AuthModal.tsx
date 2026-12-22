import { useState, type FormEvent } from 'react';
import { X, ShieldCheck, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  registerWithEmail,
  signInWithEmail,
  signInWithGooglePopup,
  signOutUser,
} from '../firebase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
}

export function AuthModal({ open, onClose, user, isAdmin }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const mapAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In now, or enable Email/Password under Firebase Console -> Authentication -> Sign-in method.';
    }
    if (raw.includes('popup-closed-by-user')) {
      return 'Google sign-in window was closed before completion.';
    }
    if (raw.includes('invalid-credential') || raw.includes('wrong-password')) {
      return 'Invalid email or password. Please check your credentials and try again.';
    }
    if (raw.includes('email-already-in-use')) {
      return 'An account with this email already exists. Switch to Sign In.';
    }
    if (raw.includes('weak-password')) {
      return 'Password must be at least 6 characters long.';
    }
    return raw;
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await signInWithGooglePopup();
      onClose();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Enter both email and password.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        onClose();
      } else {
        await registerWithEmail(email, password, displayName);
        setInfoMsg(
          'Account created. Check your inbox to verify your email before writing to Cloud Firestore.',
        );
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutUser();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F14]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-emerald-950/15 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-emerald-950/10 px-5 py-4">
          <h2 id="auth-modal-title" className="font-display text-base font-semibold text-[#102318]">
            {user ? 'Engineer Account & Access' : 'Sign In to NetForge Config'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="rounded p-1 text-[#526B5D] hover:bg-green-50 hover:text-green-900 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {user ? (
            <div className="space-y-4">
              <div className="space-y-1.5 border-b border-emerald-950/10 pb-4">
                <p className="text-sm font-semibold text-[#102318]">
                  {user.displayName || 'Network Engineer'}
                </p>
                <p className="font-mono text-xs text-[#4D6657]">{user.email}</p>
                <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4D6657]">
                  <span className="inline-flex items-center gap-1.5 text-[#102318] font-medium">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-700" />
                    Role: {isAdmin ? 'Administrator (Catalog CRUD)' : 'Authenticated Engineer'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Email: {user.emailVerified ? 'Verified' : 'Verification Required'}
                  </span>
                </div>
              </div>

              {!user.emailVerified && (
                <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 leading-relaxed">
                  Firestore security rules require a verified email address to save cloud topologies or edit catalog entries. Sign in with Google or verify your email link.
                </div>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-emerald-950/15 bg-[#F6FAF7] px-4 py-2.5 text-sm font-medium text-[#102318] hover:bg-green-50 transition-colors disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-[#4C6556] leading-relaxed">
                Sign in with Firebase to save private infrastructure topologies and sync deployment checklists across your workstations.
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 transition-colors disabled:opacity-60"
              >
                {busy ? 'Authenticating...' : 'Continue with Google'}
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-emerald-950/10" />
                <span className="mx-3 text-xs text-[#5C7567]">or Email &amp; Password</span>
                <div className="flex-grow border-t border-emerald-950/10" />
              </div>

              <div className="grid grid-cols-2 gap-1 rounded-md bg-[#EFF7F1] p-1 border border-emerald-950/10">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMsg(null);
                  }}
                  className={`rounded py-1.5 text-xs font-medium transition-colors ${
                    mode === 'signin'
                      ? 'bg-white text-green-900 shadow-xs'
                      : 'text-[#4C6556] hover:text-[#102318]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg(null);
                  }}
                  className={`rounded py-1.5 text-xs font-medium transition-colors ${
                    mode === 'signup'
                      ? 'bg-white text-green-900 shadow-xs'
                      : 'text-[#4C6556] hover:text-[#102318]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-display-name"
                      className="block text-xs font-medium text-[#2A4235] mb-1"
                    >
                      Engineer Name
                    </label>
                    <input
                      id="auth-display-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Alex Rivera, CCNP"
                      className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-sm text-[#102318] placeholder:text-[#7E9688] focus:border-green-600 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-[#2A4235] mb-1"
                  >
                    Work Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@company.net"
                    className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-sm text-[#102318] placeholder:text-[#7E9688] focus:border-green-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[#2A4235] mb-1"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-md border border-emerald-950/15 bg-white px-3 py-2 text-sm text-[#102318] placeholder:text-[#7E9688] focus:border-green-600 focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900 leading-relaxed">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {infoMsg && (
                  <div className="flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-xs text-green-900 leading-relaxed">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700 mt-0.5" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-md border border-green-700/30 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-100 transition-colors disabled:opacity-60"
                >
                  {mode === 'signin' ? 'Sign In with Email' : 'Register Engineer Account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
