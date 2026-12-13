import React, { useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { getUiText } from '../i18n/translations';
import { auth, googleProvider } from '../lib/firebase';
import type { LanguageCode } from '../types/scheme';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
  language: LanguageCode;
  onAuthSuccess: (displayName?: string) => void;
  onBrowsePublicSchemes: () => void;
}

function mapFirebaseAuthError(
  err: unknown,
  language: LanguageCode
): {
  message: string;
  needsProviderSetup?: boolean;
} {
  const e = getUiText(language).auth.errors;
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { message: e.invalidCredential };
    case 'auth/email-already-in-use':
      return { message: e.emailInUse };
    case 'auth/weak-password':
      return { message: e.weakPassword };
    case 'auth/invalid-email':
      return { message: e.invalidEmail };
    case 'auth/too-many-requests':
      return { message: e.tooManyRequests };
    case 'auth/operation-not-allowed':
      return {
        message: e.operationNotAllowed,
        needsProviderSetup: true,
      };
    case 'auth/popup-closed-by-user':
      return { message: e.popupClosed };
    default:
      return {
        message: e.genericError,
      };
  }
}

export function AuthView({
  initialMode = 'login',
  language,
  onAuthSuccess,
  onBrowsePublicSchemes,
}: AuthViewProps) {
  const t = getUiText(language).auth;
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [setupHint, setSetupHint] = useState(false);
  const [resetSentMsg, setResetSentMsg] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setSetupHint(false);
    setResetSentMsg('');
  }, [initialMode]);

  const clearFeedback = () => {
    setErrorMsg('');
    setSetupHint(false);
    setResetSentMsg('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }
    if (!password) {
      setErrorMsg(t.errors.missingPassword);
      return;
    }

    setBusy(true);
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      onAuthSuccess(cred.user.displayName ?? undefined);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, language);
      setErrorMsg(mapped.message);
      setSetupHint(Boolean(mapped.needsProviderSetup));
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setErrorMsg(t.errors.shortName);
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.errors.weakPassword);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.errors.passwordMismatch);
      return;
    }

    setBusy(true);
    try {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      await updateProfile(cred.user, { displayName: trimmedName });
      onAuthSuccess(trimmedName);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, language);
      setErrorMsg(mapped.message);
      setSetupHint(Boolean(mapped.needsProviderSetup));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }

    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetSentMsg(t.resetSent(trimmedEmail));
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, language);
      setErrorMsg(mapped.message);
      setSetupHint(Boolean(mapped.needsProviderSetup));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setBusy(true);
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithPopup(auth, googleProvider);
      onAuthSuccess(cred.user.displayName ?? undefined);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, language);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#30204D]/12 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Branding */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#30204D] text-[#F4B99D] flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-bold text-[#30204D]">
              SchemeSaathi
            </span>
          </div>

          {mode === 'login' && (
            <>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#30204D] tracking-tight pt-1">
                {t.welcomeBack}
              </h1>
              <p className="text-sm text-[#292238]/75">{t.loginSubtitle}</p>
            </>
          )}

          {mode === 'register' && (
            <>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#30204D] tracking-tight pt-1">
                {t.createTitle}
              </h1>
              <p className="text-sm text-[#292238]/75">{t.createSubtitle}</p>
            </>
          )}

          {mode === 'reset' && (
            <>
              <h1 className="font-display text-2xl font-extrabold text-[#30204D] tracking-tight pt-1">
                {t.resetTitle}
              </h1>
              <p className="text-sm text-[#292238]/75">{t.resetSubtitle}</p>
            </>
          )}
        </div>

        {/* Error / Setup Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs sm:text-sm text-rose-900 space-y-1.5"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
            {setupHint && (
              <p className="text-xs text-rose-800 pl-6">{t.setupTip}</p>
            )}
          </div>
        )}

        {resetSentMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs sm:text-sm text-emerald-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{resetSentMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.email}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.password}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-11 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#493264] hover:text-[#30204D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label className="inline-flex items-center gap-2 text-[#292238]/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#30204D]/30 text-[#30204D] focus:ring-[#493264]"
                />
                <span>{t.rememberMe}</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setMode('reset');
                }}
                className="font-semibold text-[#493264] hover:text-[#30204D] hover:underline cursor-pointer"
              >
                {t.forgotPassword}
              </button>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.signingIn}</span>
                </>
              ) : (
                <>
                  <span>{t.loginBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* REGISTRATION FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.fullName}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.email}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.password}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.newPasswordPlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-11 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#493264] hover:text-[#30204D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.confirmPassword}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.confirmPasswordPlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-11 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? t.hideConfirmPassword : t.showConfirmPassword
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#493264] hover:text-[#30204D] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.creatingAccount}</span>
                </>
              ) : (
                <>
                  <span>{t.createBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* PASSWORD RESET FORM */}
        {mode === 'reset' && (
          <form onSubmit={handlePasswordReset} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-[#30204D] mb-1.5"
              >
                {t.email}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#493264]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] pl-10 pr-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer disabled:opacity-50"
            >
              {busy ? t.sendingReset : t.sendResetBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setMode('login');
              }}
              className="w-full text-center text-xs sm:text-sm font-semibold text-[#493264] hover:text-[#30204D] cursor-pointer"
            >
              {t.backToLogin}
            </button>
          </form>
        )}

        {/* Google Auth Option & Mode Links */}
        {mode !== 'reset' && (
          <div className="space-y-4 pt-2 border-t border-[#30204D]/10">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#30204D]/20 bg-white text-sm font-semibold text-[#30204D] hover:bg-[#EEE8F6]/70 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{t.continueGoogle}</span>
            </button>

            <div className="text-center text-xs sm:text-sm text-[#292238]/75">
              {mode === 'login' ? (
                <>
                  {t.newHere}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setMode('register');
                    }}
                    className="font-semibold text-[#30204D] hover:underline cursor-pointer"
                  >
                    {t.createNewLink}
                  </button>
                </>
              ) : (
                <>
                  {t.alreadyAccount}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setMode('login');
                    }}
                    className="font-semibold text-[#30204D] hover:underline cursor-pointer"
                  >
                    {t.signInLink}
                  </button>
                </>
              )}
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={onBrowsePublicSchemes}
                className="text-xs font-medium text-[#493264] hover:text-[#30204D] underline underline-offset-4 cursor-pointer"
              >
                {t.browsePublic}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
