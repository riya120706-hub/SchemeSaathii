import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Save,
  Trash2,
  User,
  UserX,
} from 'lucide-react';
import {
  AGE_GROUPS,
  BENEFICIARY_GROUPS,
  EDUCATION_LEVELS,
  HOUSING_STATUS_OPTIONS,
  INCOME_RANGES,
  INDIAN_STATES,
  OCCUPATIONS,
} from '../data/schemes';
import {
  getUiText,
  LANGUAGE_OPTIONS,
  STAGE_LABELS,
  translateOption,
  translateState,
} from '../i18n/translations';
import type {
  CitizenProfile,
  LanguageCode,
  NavSection,
  SavedSchemeJourney,
} from '../types/scheme';

interface ProfileViewProps {
  profile: CitizenProfile;
  language: LanguageCode;
  userEmail: string | null;
  savedJourneys: SavedSchemeJourney[];
  onLanguageChange: (lang: LanguageCode) => void;
  onLogout: () => void;
  onSaveProfile: (next: CitizenProfile) => Promise<void> | void;
  onDeleteAllData: () => Promise<void> | void;
  onDeleteAccount: () => Promise<void> | void;
  onNavigate: (section: NavSection) => void;
}

export function ProfileView({
  profile,
  language,
  userEmail,
  savedJourneys,
  onLanguageChange,
  onLogout,
  onSaveProfile,
  onDeleteAllData,
  onDeleteAccount,
  onNavigate,
}: ProfileViewProps) {
  const t = getUiText(language).profile;
  const stageLabels = STAGE_LABELS[language];

  const [formState, setFormState] = useState<CitizenProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  useEffect(() => {
    setFormState(profile);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.displayName.trim()) {
      setFormError(t.nameRequiredError);
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      await onSaveProfile(formState);
      setSaveMessage(t.savedNotice);
      setTimeout(() => setSaveMessage(''), 4000);
    } finally {
      setSaving(false);
    }
  };

  const renderFieldStatus = (value: string) => {
    const isSaved = Boolean(value.trim());
    return (
      <span
        className={`text-[11px] font-semibold ${
          isSaved ? 'text-emerald-800' : 'text-[#292238]/55'
        }`}
      >
        {isSaved ? t.savedBadge : t.notProvidedBadge}
      </span>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Account Summary Header */}
      <div className="bg-white rounded-2xl border border-[#30204D]/12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-2xl bg-[#30204D] text-[#F4B99D] flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#30204D] tracking-tight">
              {profile.displayName}
            </h1>
            <p className="text-xs sm:text-sm text-[#292238]/75">
              {userEmail ?? t.signedInFallback}
              {profile.state ? ` · ${translateState(profile.state, language)}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#30204D]/20 text-sm font-semibold text-[#30204D] hover:bg-[#EEE8F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.logoutBtn}</span>
        </button>
      </div>

      {/* Reusable Smart Citizen Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-[#30204D]">
            {t.preferencesTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#292238]/70 mt-1">
            {t.preferencesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#30204D] mb-1.5">
              {t.fullName}
            </label>
            <input
              id="prof-name"
              type="text"
              maxLength={100}
              value={formState.displayName}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, displayName: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-[#30204D] mb-1.5">
              {t.email}
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={userEmail ?? ''}
              className="w-full rounded-xl border border-[#30204D]/10 bg-[#EEE8F6]/45 px-4 py-2.5 text-sm text-[#292238]/70"
            />
          </div>

          <div>
            <label htmlFor="prof-lang" className="block text-xs font-semibold text-[#30204D] mb-1.5">
              {t.preferredLanguage}
            </label>
            <select
              id="prof-lang"
              value={formState.preferredLanguage}
              onChange={(e) => {
                const nextLang = e.target.value as LanguageCode;
                setFormState((prev) => ({ ...prev, preferredLanguage: nextLang }));
                onLanguageChange(nextLang);
              }}
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-state" className="block text-xs font-semibold text-[#30204D]">
                {t.state}
              </label>
              {renderFieldStatus(formState.state)}
            </div>
            <select
              id="prof-state"
              value={formState.state}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, state: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {translateState(st, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-occ" className="block text-xs font-semibold text-[#30204D]">
                {t.occupation}
              </label>
              {renderFieldStatus(formState.occupation)}
            </div>
            <select
              id="prof-occ"
              value={formState.occupation}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, occupation: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {OCCUPATIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {translateOption(occ, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-age" className="block text-xs font-semibold text-[#30204D]">
                {t.ageGroup}
              </label>
              {renderFieldStatus(formState.ageGroup)}
            </div>
            <select
              id="prof-age"
              value={formState.ageGroup}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, ageGroup: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {AGE_GROUPS.map((a) => (
                <option key={a} value={a}>
                  {translateOption(a, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-edu" className="block text-xs font-semibold text-[#30204D]">
                {t.educationLevel}
              </label>
              {renderFieldStatus(formState.educationLevel)}
            </div>
            <select
              id="prof-edu"
              value={formState.educationLevel}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, educationLevel: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {translateOption(lvl, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-group" className="block text-xs font-semibold text-[#30204D]">
                {t.beneficiaryGroup}
              </label>
              {renderFieldStatus(formState.beneficiaryGroup)}
            </div>
            <select
              id="prof-group"
              value={formState.beneficiaryGroup}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, beneficiaryGroup: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {BENEFICIARY_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {translateOption(g, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-income" className="block text-xs font-semibold text-[#30204D]">
                {t.incomeRange}
              </label>
              {renderFieldStatus(formState.annualIncomeRange)}
            </div>
            <select
              id="prof-income"
              value={formState.annualIncomeRange}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, annualIncomeRange: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {INCOME_RANGES.map((inc) => (
                <option key={inc} value={inc}>
                  {translateOption(inc, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-housing" className="block text-xs font-semibold text-[#30204D]">
                {t.housingStatus}
              </label>
              {renderFieldStatus(formState.housingStatus)}
            </div>
            <select
              id="prof-housing"
              value={formState.housingStatus}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, housingStatus: e.target.value }))
              }
              className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="">{t.notSpecified}</option>
              {HOUSING_STATUS_OPTIONS.map((h) => (
                <option key={h} value={h}>
                  {translateOption(h, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-sm text-rose-700 font-medium">
            {formError}
          </p>
        )}

        {saveMessage && (
          <div className="inline-flex items-center gap-2 text-sm text-emerald-800 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#30204D]/10">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? t.savingBtn : t.saveBtn}</span>
          </button>

          <div className="flex flex-wrap items-center gap-4">
            {confirmClearData ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-800 font-medium">
                  {t.confirmDeletePrompt}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteAllData();
                    setConfirmClearData(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                >
                  {t.confirmDeleteBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearData(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#292238]/75 cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteAccount(false);
                  setConfirmClearData(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t.deleteDataBtn}</span>
              </button>
            )}

            {confirmDeleteAccount ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-800 font-medium">
                  {t.confirmAccountPrompt}
                </span>
                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={async () => {
                    setDeletingAccount(true);
                    try {
                      await onDeleteAccount();
                    } finally {
                      setDeletingAccount(false);
                      setConfirmDeleteAccount(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-800 text-white text-xs font-semibold hover:bg-rose-900 cursor-pointer disabled:opacity-50"
                >
                  {t.confirmAccountBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAccount(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#292238]/75 cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setConfirmClearData(false);
                  setConfirmDeleteAccount(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-rose-800 hover:text-rose-950 cursor-pointer"
              >
                <UserX className="w-4 h-4" />
                <span>{t.deleteAccountBtn}</span>
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Saved Schemes Summary */}
      <div className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-xl font-bold text-[#30204D]">
            {t.savedSchemesTitle(savedJourneys.length)}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('journey')}
            className="text-sm font-semibold text-[#30204D] hover:underline cursor-pointer"
          >
            {t.openJourneyLink}
          </button>
        </div>

        {savedJourneys.length === 0 ? (
          <p className="text-sm text-[#292238]/70">{t.noSavedSchemes}</p>
        ) : (
          <ul className="divide-y divide-[#30204D]/10">
            {savedJourneys.map((item) => (
              <li key={item.schemeId} className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-semibold text-[#30204D]">{item.schemeName}</span>
                <span className="text-xs text-[#493264] font-medium">
                  {stageLabels[item.stage] ?? item.stage}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
