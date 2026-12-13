import React, { useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  HeartPulse,
  Home,
  Search,
  Sprout,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import {
  QUICK_CATEGORIES,
  SCHEMES_DATABASE,
  analyzeCitizenQuery,
  filterSchemes,
} from '../data/schemes';
import {
  getLocalizedScheme,
  getLocalizedSituationExplanation,
} from '../i18n/schemeContent';
import {
  CATEGORY_LABELS,
  getUiText,
  GOV_LEVEL_LABELS,
  STAGE_LABELS,
  translateCategory,
  translateState,
} from '../i18n/translations';
import type {
  CitizenProfile,
  LanguageCode,
  NavSection,
  QuickCategory,
  SavedSchemeJourney,
} from '../types/scheme';

interface HomeViewProps {
  profile: CitizenProfile;
  journeys: SavedSchemeJourney[];
  onSearchSituation: (query: string) => void;
  onSelectCategory: (category: QuickCategory) => void;
  onOpenSchemeDetail: (schemeId: string) => void;
  onNavigate: (section: NavSection) => void;
}

const CATEGORY_ICONS: Record<QuickCategory, React.ComponentType<{ className?: string }>> = {
  Education: GraduationCap,
  Housing: Home,
  Healthcare: HeartPulse,
  Agriculture: Sprout,
  Employment: Briefcase,
  'Women and Child Welfare': Users,
  'Pension and Senior Citizens': UserCheck,
  'Disability Assistance': Accessibility,
  'Financial Assistance': Wallet,
};

const SAMPLE_SITUATIONS: Record<LanguageCode, string[]> = {
  en: [
    'I need financial assistance for my college fees.',
    'I want government support to build a house.',
    'I am a farmer looking for financial benefits.',
    'I need help with medical expenses.',
    'I am unemployed and looking for government assistance.',
    'I am a senior citizen looking for pension support.',
  ],
  hi: [
    'मुझे कॉलेज की फीस के लिए आर्थिक सहायता चाहिए।',
    'मुझे घर बनाने के लिए सरकारी सहायता चाहिए।',
    'मैं एक किसान हूँ और सरकारी लाभ की तलाश कर रहा हूँ।',
    'मुझे इलाज के खर्च में मदद चाहिए।',
    'मैं बेरोजगार हूँ और सरकारी सहायता चाहता हूँ।',
    'मैं वरिष्ठ नागरिक हूँ और पेंशन सहायता चाहता हूँ।',
  ],
  te: [
    'నాకు కాలేజీ ఫీజు కోసం ఆర్థిక సహాయం కావాలి.',
    'ఇల్లు కట్టుకోవడానికి ప్రభుత్వ సహాయం కావాలి.',
    'నేను రైతును, ప్రభుత్వ ప్రయోజనాల కోసం చూస్తున్నాను.',
    'వైద్య ఖర్చులకు సహాయం కావాలి.',
    'నేను నిరుద్యోగిని, ప్రభుత్వ సహాయం కోసం చూస్తున్నాను.',
    'నేను సీనియర్ సిటిజన్, పెన్షన్ సహాయం కావాలి.',
  ],
};

export function HomeView({
  profile,
  journeys,
  onSearchSituation,
  onSelectCategory,
  onOpenSchemeDetail,
  onNavigate,
}: HomeViewProps) {
  const language = profile.preferredLanguage;
  const ui = getUiText(language);
  const t = ui.home;
  const stageLabels = STAGE_LABELS[language];
  const categoryLabels = CATEGORY_LABELS[language];

  const [queryInput, setQueryInput] = useState('');
  const [validationError, setValidationError] = useState('');
  const [analyzedQuery, setAnalyzedQuery] = useState('');

  const handleAnalyzeSituation = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) {
      setValidationError(t.emptyQueryError);
      return;
    }
    setValidationError('');
    setAnalyzedQuery(trimmed);
  };

  const handleTrySample = (sample: string) => {
    setQueryInput(sample);
    setValidationError('');
    setAnalyzedQuery(sample);
  };

  const previewAnalysis = analyzedQuery
    ? analyzeCitizenQuery(analyzedQuery, language)
    : null;

  const previewMatches = analyzedQuery
    ? filterSchemes(SCHEMES_DATABASE, { query: analyzedQuery })
    : [];

  // Overall document checklist progress across saved schemes
  let collectedDocsTotal = 0;
  let requiredDocsTotal = 0;
  for (const j of journeys) {
    const scheme = SCHEMES_DATABASE.find((s) => s.id === j.schemeId);
    if (scheme) {
      requiredDocsTotal += scheme.requiredDocuments.length;
      collectedDocsTotal += j.collectedDocumentIds.filter((id) =>
        scheme.requiredDocuments.some((d) => d.id === id)
      ).length;
    }
  }

  // Compute Next Recommended Action cleanly from saved journeys or profile completeness
  const hasBasicProfile = Boolean(
    profile.occupation || profile.ageGroup || profile.educationLevel || profile.housingStatus
  );

  let nextActionText = t.nextDescribeAction;
  let nextActionBtnLabel = t.nextExploreBtn;
  let nextActionTarget: NavSection = 'discover';

  if (journeys.length > 0) {
    const primary = journeys[0];
    const primaryScheme = SCHEMES_DATABASE.find((s) => s.id === primary.schemeId);
    const totalDocs = primaryScheme?.requiredDocuments.length ?? 0;
    const collected = primaryScheme
      ? primary.collectedDocumentIds.filter((id) =>
          primaryScheme.requiredDocuments.some((d) => d.id === id)
        ).length
      : 0;
    const remaining = Math.max(0, totalDocs - collected);

    if (primary.stage === 'Completed') {
      nextActionText = `${primary.schemeName}: ${ui.journey.actions.completed}`;
    } else if (primary.stage === 'Application Submitted') {
      nextActionText = `${primary.schemeName}: ${ui.journey.actions.submitted}`;
    } else if (!primary.latestEligibilityOutcome) {
      nextActionText = `${primary.schemeName}: ${ui.journey.actions.runCheck}`;
    } else if (remaining > 0) {
      nextActionText = `${primary.schemeName}: ${ui.journey.actions.collectRemaining(remaining)}`;
    } else {
      nextActionText = `${primary.schemeName}: ${ui.journey.actions.readyAllDocs(totalDocs)}`;
    }
    nextActionBtnLabel = t.openJourneyLink;
    nextActionTarget = 'journey';
  } else if (!hasBasicProfile) {
    nextActionText = t.nextProfileAction;
    nextActionBtnLabel = t.nextProfileBtn;
    nextActionTarget = 'profile';
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Primary Need Search */}
      <section className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#493264]">
            {t.welcomePrefix}, {profile.displayName}
            {profile.state ? ` · ${translateState(profile.state, language)}` : ''}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#30204D] tracking-tight mt-1">
            {t.navigatorTitle}
          </h1>
          <p className="text-sm text-[#292238]/75 mt-1 max-w-2xl">
            {t.navigatorSubtitle}
          </p>
        </div>

        {/* Single Prominent Search Input */}
        <form onSubmit={handleAnalyzeSituation} noValidate className="space-y-3">
          <label htmlFor="dashboard-situation-search" className="sr-only">
            {t.searchPlaceholder}
          </label>
          <div className="rounded-2xl border border-[#30204D]/20 bg-[#FBF9FC] p-2 flex flex-col sm:flex-row gap-2.5 focus-within:border-[#30204D] focus-within:ring-2 focus-within:ring-[#EEE8F6]">
            <div className="flex-1 flex items-center gap-3 px-3 py-1.5">
              <Search className="w-5 h-5 text-[#493264] shrink-0" />
              <input
                id="dashboard-situation-search"
                type="text"
                value={queryInput}
                onChange={(e) => {
                  setQueryInput(e.target.value);
                  if (validationError) setValidationError('');
                }}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent text-sm sm:text-base text-[#292238] placeholder:text-[#292238]/45 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.identifyBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!queryInput.trim()) {
                    onNavigate('discover');
                  } else {
                    onSearchSituation(queryInput.trim());
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-[#EEE8F6] text-[#30204D] text-sm font-semibold hover:bg-[#F4B99D]/45 transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.browseAllBtn}
              </button>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-xs sm:text-sm text-rose-700 font-medium">
              {validationError}
            </p>
          )}
        </form>

        {/* Situation Examples */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#292238]/65">{t.examplesLabel}</span>
          {SAMPLE_SITUATIONS[language].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleTrySample(sample)}
              className="text-left text-xs bg-[#EEE8F6]/65 hover:bg-[#EEE8F6] text-[#30204D] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Situation Analysis Preview */}
        {previewAnalysis && (
          <div className="rounded-xl bg-[#EEE8F6]/65 border border-[#30204D]/12 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#30204D]">
                  {getLocalizedSituationExplanation(
                    previewAnalysis.matchedCategories,
                    analyzedQuery,
                    language
                  )}
                </p>
                <p className="text-xs text-[#292238]/75 mt-0.5 tabular-nums">
                  {t.foundSchemes(previewMatches.length)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSearchSituation(analyzedQuery)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#30204D] text-white text-xs sm:text-sm font-semibold hover:bg-[#493264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.openInDiscover}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {previewAnalysis.followUpQuestions.length > 0 && (
              <div className="text-xs sm:text-sm text-[#30204D] space-y-1">
                <p className="font-semibold">{t.followUpTitle}</p>
                <ul className="list-disc pl-5 space-y-0.5 text-[#292238]/80">
                  {previewAnalysis.followUpQuestions.slice(0, 2).map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            {previewMatches.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {previewMatches.slice(0, 4).map((rawScheme) => {
                  const scheme = getLocalizedScheme(rawScheme, language);
                  return (
                    <button
                      key={scheme.id}
                      type="button"
                      onClick={() => onOpenSchemeDetail(scheme.id)}
                      className="text-left bg-white rounded-xl border border-[#30204D]/10 p-4 hover:border-[#30204D]/35 transition-all cursor-pointer"
                    >
                      <p className="text-xs text-[#493264] font-medium">
                        {GOV_LEVEL_LABELS[language][scheme.governmentLevel]} ·{' '}
                        {translateCategory(scheme.category, language)}
                      </p>
                      <p className="font-display text-sm font-bold text-[#30204D] mt-0.5">
                        {scheme.officialName}
                      </p>
                      <p className="text-xs text-[#292238]/75 mt-1 line-clamp-2">
                        {scheme.shortDescription}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Dashboard Summary Cards: Saved Schemes, Document Progress, Next Recommended Action */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#493264]">
                {t.journeyCardTitle}
              </span>
              <Bookmark className="w-4 h-4 text-[#30204D]" />
            </div>
            <p className="font-display text-2xl font-extrabold text-[#30204D] tabular-nums">
              {t.savedSchemesCount(journeys.length)}
            </p>
            {journeys.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-[#292238]/80 pt-1">
                {journeys.slice(0, 2).map((j) => (
                  <li key={j.schemeId} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-[#30204D]">
                      {j.schemeName}
                    </span>
                    <span className="shrink-0 text-[#493264]">
                      {stageLabels[j.stage] ?? j.stage}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#292238]/70">{t.journeyEmptyHint}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('journey')}
            className="text-xs font-semibold text-[#30204D] hover:underline text-left cursor-pointer"
          >
            {t.openJourneyLink}
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#493264]">
                {t.checklistCardTitle}
              </span>
              <FileCheck2 className="w-4 h-4 text-[#30204D]" />
            </div>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#30204D] tabular-nums">
              {requiredDocsTotal > 0
                ? ui.checklist.progressText(collectedDocsTotal, requiredDocsTotal)
                : t.checklistEmptyHeadline}
            </p>
            <p className="text-xs text-[#292238]/70 leading-relaxed">
              {requiredDocsTotal > 0 ? t.checklistActiveDesc : t.checklistEmptyDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(journeys.length > 0 ? 'journey' : 'discover')}
            className="text-xs font-semibold text-[#30204D] hover:underline text-left cursor-pointer"
          >
            {journeys.length > 0 ? t.updateChecklistLink : t.findSchemeFirstLink}
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#493264]">
                {t.nextCardTitle}
              </span>
              <Compass className="w-4 h-4 text-[#30204D]" />
            </div>
            <p className="text-sm font-semibold text-[#30204D] leading-snug">
              {nextActionText}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(nextActionTarget)}
            className="text-xs font-semibold text-[#30204D] hover:underline text-left cursor-pointer"
          >
            {nextActionBtnLabel}
          </button>
        </div>
      </section>

      {/* Quick Scheme Categories (All 9) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#30204D] tracking-tight">
            {t.categoriesTitle}
          </h2>
          <p className="text-sm text-[#292238]/75 mt-0.5">{t.categoriesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id];
            const count = SCHEMES_DATABASE.filter(
              (s) => s.category === category.id || s.quickCategories.includes(category.id)
            ).length;
            const catMeta = categoryLabels[category.id];

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="group text-left bg-white rounded-2xl border border-[#30204D]/12 p-4 sm:p-5 hover:border-[#30204D]/35 hover:shadow-sm transition-all flex items-start gap-4 cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#EEE8F6] text-[#30204D] group-hover:bg-[#30204D] group-hover:text-[#F4B99D] transition-colors flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#30204D]">
                      {catMeta.title}
                    </h3>
                    <span className="text-xs font-medium text-[#493264] tabular-nums">
                      {count}
                    </span>
                  </div>
                  <p className="text-xs text-[#292238]/70 mt-0.5 leading-snug">
                    {catMeta.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Civic Notice */}
      <section className="rounded-2xl bg-[#EEE8F6]/65 border border-[#30204D]/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#292238]/80">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#30204D] shrink-0 mt-0.5" />
          <span>{t.civicNotice}</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="text-xs sm:text-sm font-semibold text-[#30204D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.askAiLink}
        </button>
      </section>
    </div>
  );
}
