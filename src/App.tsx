import { useEffect, useState } from 'react';
import { deleteUser, onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { AssistantView } from './components/AssistantView';
import { AuthView } from './components/AuthView';
import { DiscoverView } from './components/DiscoverView';
import { EligibilityView } from './components/EligibilityView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { JourneyView } from './components/JourneyView';
import { Navbar } from './components/Navbar';
import { ProfileView } from './components/ProfileView';
import { SCHEMES_DATABASE, analyzeCitizenQuery } from './data/schemes';
import { getUiText, OUTCOME_LABELS, STAGE_LABELS } from './i18n/translations';
import { auth } from './lib/firebase';
import {
  DEFAULT_CITIZEN_PROFILE,
  deleteAllCloudUserData,
  deleteCloudJourney,
  fetchCloudJourneys,
  fetchCloudProfile,
  upsertCloudJourney,
  upsertCloudProfile,
} from './lib/persistence';
import type {
  CitizenProfile,
  EligibilityEvaluationResult,
  EligibilityInput,
  JourneyStage,
  LanguageCode,
  NavSection,
  QuickCategory,
  SavedSchemeJourney,
  SchemeRecord,
} from './types/scheme';

const LANG_STORAGE_KEY = 'schemesaathi_lang';

const PROTECTED_SECTIONS = new Set<NavSection>([
  'home',
  'eligibility',
  'journey',
  'assistant',
  'profile',
]);

function readInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'hi' || saved === 'te' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'en';
}

function SchemeSaathiApp() {
  const [activeSection, setActiveSection] = useState<NavSection>('login');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSchemeId, setSelectedSchemeId] = useState('auto');
  const [focusedDetailSchemeId, setFocusedDetailSchemeId] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [uiLanguage, setUiLanguage] = useState<LanguageCode>(() => readInitialLanguage());
  const [profile, setProfile] = useState<CitizenProfile>(() => ({
    ...DEFAULT_CITIZEN_PROFILE,
    preferredLanguage: readInitialLanguage(),
  }));
  const [journeys, setJourneys] = useState<SavedSchemeJourney[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(
    null
  );

  const ui = getUiText(uiLanguage);

  useEffect(() => {
    document.documentElement.lang = uiLanguage;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, uiLanguage);
    } catch {
      // ignore storage errors
    }
  }, [uiLanguage]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        try {
          const [cloudProfile, cloudJourneys] = await Promise.all([
            fetchCloudProfile(nextUser.uid),
            fetchCloudJourneys(nextUser.uid),
          ]);

          if (cloudProfile) {
            setProfile(cloudProfile);
            setUiLanguage(cloudProfile.preferredLanguage);
          } else {
            const currentLang = readInitialLanguage();
            const initial: CitizenProfile = {
              ...DEFAULT_CITIZEN_PROFILE,
              displayName: nextUser.displayName || 'Citizen',
              preferredLanguage: currentLang,
            };
            await upsertCloudProfile(nextUser.uid, initial);
            setProfile(initial);
            setUiLanguage(currentLang);
          }

          setJourneys(cloudJourneys);
          setActiveSection((prev) =>
            prev === 'login' || prev === 'register' ? 'home' : prev
          );
        } catch (err) {
          console.error('Failed loading user data:', err);
          const errLang = readInitialLanguage();
          showToast(getUiText(errLang).toasts.loadError, 'error');
        }
      } else {
        const storedLang = readInitialLanguage();
        setProfile({ ...DEFAULT_CITIZEN_PROFILE, preferredLanguage: storedLang });
        setUiLanguage(storedLang);
        setJourneys([]);
        setActiveSection((prev) => (PROTECTED_SECTIONS.has(prev) ? 'login' : prev));
      }
    });
    return unsubscribe;
  }, []);

  const handleNavigate = (section: NavSection) => {
    if (!user && PROTECTED_SECTIONS.has(section)) {
      showToast(ui.toasts.signInDashboard, 'error');
      setActiveSection('login');
      return;
    }
    if (section !== 'discover') {
      setFocusedDetailSchemeId(null);
    }
    setActiveSection(section);
  };

  const handleAuthSuccess = async (displayName?: string) => {
    if (displayName && auth.currentUser) {
      const nextProf: CitizenProfile = {
        ...profile,
        displayName,
        preferredLanguage: uiLanguage,
      };
      setProfile(nextProf);
      try {
        await upsertCloudProfile(auth.currentUser.uid, nextProf);
      } catch {
        // handled on auth listener sync
      }
    }
    setActiveSection('home');
    showToast(ui.toasts.signedIn);
  };

  const handleLogout = async () => {
    const langBeforeLogout = uiLanguage;
    await signOut(auth);
    setProfile({ ...DEFAULT_CITIZEN_PROFILE, preferredLanguage: langBeforeLogout });
    setJourneys([]);
    setFocusedDetailSchemeId(null);
    setActiveSection('login');
    showToast(getUiText(langBeforeLogout).toasts.loggedOut);
  };

  const handleLanguageChange = async (lang: LanguageCode) => {
    setUiLanguage(lang);
    const updated: CitizenProfile = { ...profile, preferredLanguage: lang };
    setProfile(updated);
    if (user) {
      try {
        await upsertCloudProfile(user.uid, updated);
      } catch {
        // non-blocking
      }
    }
  };

  const handleSearchSituation = async (query: string) => {
    const analysis = analyzeCitizenQuery(query, uiLanguage);
    setSearchQuery(query);
    if (analysis.matchedCategories.length === 1) {
      setSelectedCategory(analysis.matchedCategories[0]);
    } else {
      setSelectedCategory('All');
    }
    setFocusedDetailSchemeId(null);

    if (
      user &&
      (analysis.detectedEducation ||
        analysis.detectedState ||
        analysis.detectedOccupation ||
        analysis.detectedHousing)
    ) {
      const updated: CitizenProfile = {
        ...profile,
        state: analysis.detectedState ?? profile.state,
        educationLevel: analysis.detectedEducation ?? profile.educationLevel,
        occupation: analysis.detectedOccupation ?? profile.occupation,
        housingStatus: analysis.detectedHousing ?? profile.housingStatus,
      };
      setProfile(updated);
      try {
        await upsertCloudProfile(user.uid, updated);
      } catch {
        // non-blocking
      }
    }
    setActiveSection('discover');
  };

  const handleSelectCategory = (category: QuickCategory) => {
    setSearchQuery('');
    setSelectedCategory(category);
    setFocusedDetailSchemeId(null);
    setActiveSection('discover');
  };

  const handleOpenSchemeDetail = (schemeId: string) => {
    setFocusedDetailSchemeId(schemeId);
    setActiveSection('discover');
  };

  const handleSchemeViewed = async (schemeId: string) => {
    if (!user) return;
    const nextRecent = [
      schemeId,
      ...(profile.recentlyViewedSchemeIds || []).filter((id) => id !== schemeId),
    ].slice(0, 8);
    if (
      nextRecent.length === profile.recentlyViewedSchemeIds.length &&
      nextRecent[0] === profile.recentlyViewedSchemeIds[0]
    ) {
      return;
    }
    const updated = { ...profile, recentlyViewedSchemeIds: nextRecent };
    setProfile(updated);
    try {
      await upsertCloudProfile(user.uid, updated);
    } catch {
      // non-blocking
    }
  };

  const handleToggleSaveScheme = async (scheme: SchemeRecord) => {
    if (!user) {
      showToast(ui.toasts.signInSaveScheme, 'error');
      setActiveSection('login');
      return;
    }

    const exists = journeys.some((j) => j.schemeId === scheme.id);
    if (exists) {
      const next = journeys.filter((j) => j.schemeId !== scheme.id);
      setJourneys(next);
      await deleteCloudJourney(user.uid, scheme.id);
      showToast(ui.toasts.removedScheme(scheme.officialName));
    } else {
      const now = new Date().toISOString();
      const newJourney: SavedSchemeJourney = {
        schemeId: scheme.id,
        schemeName: scheme.officialName,
        stage: 'Exploring',
        collectedDocumentIds: [],
        completedTaskIds: [],
        notes: '',
        savedAt: now,
        updatedAt: now,
      };
      const next = [newJourney, ...journeys];
      setJourneys(next);
      await upsertCloudJourney(user.uid, newJourney, profile);
      showToast(ui.toasts.savedScheme(scheme.officialName));
    }
  };

  const handleSaveWithEligibility = async (
    scheme: SchemeRecord,
    result: EligibilityEvaluationResult,
    navigateToChecklist = false
  ) => {
    if (!user) {
      showToast(ui.toasts.signInSaveEligibility, 'error');
      setActiveSection('login');
      return;
    }

    const existing = journeys.find((j) => j.schemeId === scheme.id);
    const now = new Date().toISOString();
    const updated: SavedSchemeJourney = existing
      ? {
          ...existing,
          stage:
            existing.stage === 'Exploring'
              ? 'Checking Eligibility'
              : existing.stage,
          latestEligibilityOutcome: result.outcome,
          latestEligibilitySummary: result.summary,
          updatedAt: now,
        }
      : {
          schemeId: scheme.id,
          schemeName: scheme.officialName,
          stage: 'Checking Eligibility',
          collectedDocumentIds: [],
          completedTaskIds: [],
          latestEligibilityOutcome: result.outcome,
          latestEligibilitySummary: result.summary,
          notes: '',
          savedAt: now,
          updatedAt: now,
        };

    const next = existing
      ? journeys.map((j) => (j.schemeId === scheme.id ? updated : j))
      : [updated, ...journeys];
    setJourneys(next);
    await upsertCloudJourney(user.uid, updated, profile);
    const translatedOutcome = OUTCOME_LABELS[uiLanguage][result.outcome] ?? result.outcome;
    showToast(ui.toasts.savedEligibility(translatedOutcome));
    if (navigateToChecklist) {
      setActiveSection('journey');
    }
  };

  const handleToggleDocumentCollected = async (
    scheme: SchemeRecord,
    docId: string
  ) => {
    if (!user) {
      showToast(ui.toasts.signInSaveChecklist, 'error');
      setActiveSection('login');
      return;
    }

    const previousJourneys = journeys;
    const existing = journeys.find((j) => j.schemeId === scheme.id);
    const now = new Date().toISOString();

    const base: SavedSchemeJourney = existing ?? {
      schemeId: scheme.id,
      schemeName: scheme.officialName,
      stage: 'Collecting Documents',
      collectedDocumentIds: [],
      completedTaskIds: [],
      notes: '',
      savedAt: now,
      updatedAt: now,
    };

    const alreadyCollected = base.collectedDocumentIds.includes(docId);
    const nextDocs = alreadyCollected
      ? base.collectedDocumentIds.filter((id) => id !== docId)
      : [...base.collectedDocumentIds, docId];

    const allDocsDone =
      scheme.requiredDocuments.length > 0 &&
      scheme.requiredDocuments.every((d) => nextDocs.includes(d.id));

    let nextStage = base.stage;
    if (
      base.stage === 'Exploring' ||
      base.stage === 'Checking Eligibility'
    ) {
      nextStage = nextDocs.length > 0 ? 'Collecting Documents' : base.stage;
    }
    if (allDocsDone && base.stage === 'Collecting Documents') {
      nextStage = 'Ready to Apply';
    }

    const updated: SavedSchemeJourney = {
      ...base,
      stage: nextStage,
      collectedDocumentIds: nextDocs,
      updatedAt: now,
    };

    const next = existing
      ? journeys.map((j) => (j.schemeId === scheme.id ? updated : j))
      : [updated, ...journeys];
    setJourneys(next);

    try {
      await upsertCloudJourney(user.uid, updated, profile);
    } catch (err) {
      console.error('Checklist persistence error:', err);
      setJourneys(previousJourneys);
      showToast(ui.toasts.checklistSaveError, 'error');
    }
  };

  const handleChangeStage = async (schemeId: string, stage: JourneyStage) => {
    if (!user) return;
    const target = journeys.find((j) => j.schemeId === schemeId);
    if (!target) return;
    const updated: SavedSchemeJourney = {
      ...target,
      stage,
      updatedAt: new Date().toISOString(),
    };
    setJourneys(journeys.map((j) => (j.schemeId === schemeId ? updated : j)));
    await upsertCloudJourney(user.uid, updated, profile);
    showToast(ui.toasts.stageUpdated(STAGE_LABELS[uiLanguage][stage] ?? stage));
  };

  const handleSaveNotes = async (schemeId: string, notes: string) => {
    if (!user) return;
    const target = journeys.find((j) => j.schemeId === schemeId);
    if (!target) return;
    const updated: SavedSchemeJourney = {
      ...target,
      notes: notes.slice(0, 2000),
      updatedAt: new Date().toISOString(),
    };
    setJourneys(journeys.map((j) => (j.schemeId === schemeId ? updated : j)));
    await upsertCloudJourney(user.uid, updated, profile);
    showToast(ui.toasts.notesSaved);
  };

  const handleRemoveScheme = async (schemeId: string) => {
    if (!user) return;
    setJourneys(journeys.filter((j) => j.schemeId !== schemeId));
    await deleteCloudJourney(user.uid, schemeId);
    showToast(ui.toasts.schemeRemoved);
  };

  const handleSaveProfile = async (nextProfile: CitizenProfile) => {
    if (!user) return;
    const saved = await upsertCloudProfile(user.uid, nextProfile);
    setProfile(saved);
    setUiLanguage(saved.preferredLanguage);
    showToast(getUiText(saved.preferredLanguage).toasts.profileSaved);
  };

  const handleUpdateEligibilityInput = async (input: EligibilityInput) => {
    const merged: CitizenProfile = { ...profile, ...input };
    setProfile(merged);
    if (user) {
      try {
        await upsertCloudProfile(user.uid, merged);
      } catch {
        // non-blocking
      }
    }
  };

  const handleDeleteAllData = async () => {
    if (!user) return;
    await deleteAllCloudUserData(user.uid);
    const fresh: CitizenProfile = {
      ...DEFAULT_CITIZEN_PROFILE,
      displayName: user.displayName || 'Citizen',
      preferredLanguage: uiLanguage,
    };
    await upsertCloudProfile(user.uid, fresh);
    setProfile(fresh);
    setJourneys([]);
    showToast(ui.toasts.dataCleared);
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    try {
      await deleteAllCloudUserData(user.uid);
      await deleteUser(user);
      setProfile({ ...DEFAULT_CITIZEN_PROFILE, preferredLanguage: uiLanguage });
      setJourneys([]);
      setFocusedDetailSchemeId(null);
      setActiveSection('login');
      showToast(ui.toasts.accountDeleted);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: string }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        showToast(ui.toasts.reauthRequired, 'error');
      } else {
        showToast(ui.toasts.loadError, 'error');
      }
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FBF9FC] flex items-center justify-center">
        <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#30204D]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>{ui.toasts.loadingApp}</span>
        </div>
      </div>
    );
  }

  const isSignedIn = Boolean(user);

  const eligibilityInput: EligibilityInput = {
    state: profile.state || '',
    ageGroup: profile.ageGroup || '',
    beneficiaryGroup: profile.beneficiaryGroup || '',
    annualIncomeRange: profile.annualIncomeRange || '',
    occupation: profile.occupation || '',
    educationLevel: profile.educationLevel || '',
    course: profile.course || '',
    institutionType: profile.institutionType || '',
    admissionStatus: profile.admissionStatus || '',
    housingStatus: profile.housingStatus || '',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9FC] text-[#292238]">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        savedCount={journeys.length}
        isSignedIn={isSignedIn}
        displayName={profile.displayName}
        onLogout={handleLogout}
        language={uiLanguage}
        onLanguageChange={handleLanguageChange}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#30204D] text-white rounded-xl px-4 py-3 shadow-lg flex items-center gap-3 text-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F4B99D] shrink-0" />
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={ui.toasts.dismiss}
            className="text-white/75 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {!isSignedIn &&
          (activeSection === 'login' ||
            activeSection === 'register' ||
            PROTECTED_SECTIONS.has(activeSection)) && (
            <AuthView
              initialMode={activeSection === 'register' ? 'register' : 'login'}
              language={uiLanguage}
              onAuthSuccess={handleAuthSuccess}
              onBrowsePublicSchemes={() => setActiveSection('discover')}
            />
          )}

        {isSignedIn && activeSection === 'home' && (
          <HomeView
            profile={{ ...profile, preferredLanguage: uiLanguage }}
            journeys={journeys}
            onSearchSituation={handleSearchSituation}
            onSelectCategory={handleSelectCategory}
            onOpenSchemeDetail={handleOpenSchemeDetail}
            onNavigate={handleNavigate}
          />
        )}

        {activeSection === 'discover' && (
          <DiscoverView
            language={uiLanguage}
            citizenProfile={profile}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectedCategoryChange={setSelectedCategory}
            focusedSchemeId={focusedDetailSchemeId}
            onClearFocusedScheme={() => setFocusedDetailSchemeId(null)}
            onSchemeViewed={handleSchemeViewed}
            journeys={journeys}
            onToggleSaveScheme={handleToggleSaveScheme}
            onToggleDocumentCollected={handleToggleDocumentCollected}
            onCheckEligibility={(schemeId) => {
              setSelectedSchemeId(schemeId);
              handleNavigate('eligibility');
            }}
            onAskAssistant={(schemeId) => {
              setSelectedSchemeId(schemeId);
              handleNavigate('assistant');
            }}
          />
        )}

        {isSignedIn && activeSection === 'eligibility' && (
          <EligibilityView
            language={uiLanguage}
            selectedSchemeId={
              selectedSchemeId === 'auto' ? SCHEMES_DATABASE[0].id : selectedSchemeId
            }
            onSelectSchemeId={setSelectedSchemeId}
            initialInput={eligibilityInput}
            onUpdateInput={handleUpdateEligibilityInput}
            savedSchemeIds={journeys.map((j) => j.schemeId)}
            onSaveWithEligibility={handleSaveWithEligibility}
            onAskAssistant={(schemeId) => {
              setSelectedSchemeId(schemeId);
              handleNavigate('assistant');
            }}
          />
        )}

        {isSignedIn && activeSection === 'journey' && (
          <JourneyView
            language={uiLanguage}
            citizenProfile={profile}
            journeys={journeys}
            onChangeStage={handleChangeStage}
            onToggleDocumentCollected={handleToggleDocumentCollected}
            onSaveNotes={handleSaveNotes}
            onRemoveScheme={handleRemoveScheme}
            onCheckEligibility={(schemeId) => {
              setSelectedSchemeId(schemeId);
              handleNavigate('eligibility');
            }}
            onOpenSchemeDetail={handleOpenSchemeDetail}
            onAskAssistant={(schemeId) => {
              setSelectedSchemeId(schemeId);
              handleNavigate('assistant');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {isSignedIn && activeSection === 'assistant' && (
          <AssistantView
            language={uiLanguage}
            selectedSchemeId={selectedSchemeId}
            onSelectSchemeId={setSelectedSchemeId}
            activeSearchQuery={searchQuery}
            onOpenSchemeDetail={handleOpenSchemeDetail}
            onCheckEligibility={(schemeId) => {
              setSelectedSchemeId(schemeId);
              handleNavigate('eligibility');
            }}
            citizenProfile={profile}
          />
        )}

        {isSignedIn && activeSection === 'profile' && (
          <ProfileView
            profile={profile}
            language={uiLanguage}
            userEmail={user?.email ?? null}
            savedJourneys={journeys}
            onLanguageChange={handleLanguageChange}
            onLogout={handleLogout}
            onSaveProfile={handleSaveProfile}
            onDeleteAllData={handleDeleteAllData}
            onDeleteAccount={handleDeleteAccount}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="border-t border-[#30204D]/10 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#292238]/70">
          <div className="space-y-1">
            <p className="font-semibold text-[#30204D]">
              {ui.brandName} · {ui.tagline}
            </p>
            <p>{ui.footerNotice}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('discover')}
              className="hover:text-[#30204D] font-medium cursor-pointer"
            >
              {ui.nav.discover}
            </button>
            {isSignedIn && (
              <>
                <button
                  type="button"
                  onClick={() => handleNavigate('eligibility')}
                  className="hover:text-[#30204D] font-medium cursor-pointer"
                >
                  {ui.nav.eligibility}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('journey')}
                  className="hover:text-[#30204D] font-medium cursor-pointer"
                >
                  {ui.nav.journey}
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SchemeSaathiApp />
    </ErrorBoundary>
  );
}
