import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Filter,
  GitCompareArrows,
  HelpCircle,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import {
  QUICK_CATEGORIES,
  SCHEMES_DATABASE,
  analyzeCitizenQuery,
  filterSchemes,
} from '../data/schemes';
import {
  evaluateLocalizedEligibility,
  getLocalizedScheme,
  getLocalizedSituationExplanation,
} from '../i18n/schemeContent';
import {
  getUiText,
  GOV_LEVEL_LABELS,
  translateCategory,
  translateOption,
  translateState,
} from '../i18n/translations';
import type {
  CitizenProfile,
  EligibilityInput,
  LanguageCode,
  QuickCategory,
  SavedSchemeJourney,
  SchemeRecord,
} from '../types/scheme';
import { DocumentChecklist } from './DocumentChecklist';

interface DiscoverViewProps {
  language: LanguageCode;
  citizenProfile: CitizenProfile;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  selectedCategory: string;
  onSelectedCategoryChange: (cat: string) => void;
  focusedSchemeId: string | null;
  onClearFocusedScheme: () => void;
  onSchemeViewed: (schemeId: string) => void;
  journeys: SavedSchemeJourney[];
  onToggleSaveScheme: (scheme: SchemeRecord) => void;
  onToggleDocumentCollected: (scheme: SchemeRecord, docId: string) => void;
  onCheckEligibility: (schemeId: string) => void;
  onAskAssistant: (schemeId: string) => void;
}

export function DiscoverView({
  language,
  citizenProfile,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectedCategoryChange,
  focusedSchemeId,
  onClearFocusedScheme,
  onSchemeViewed,
  journeys,
  onToggleSaveScheme,
  onToggleDocumentCollected,
  onCheckEligibility,
  onAskAssistant,
}: DiscoverViewProps) {
  const t = getUiText(language).discover;
  const [selectedState, setSelectedState] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLimitNotice, setCompareLimitNotice] = useState(false);

  const [detailScheme, setDetailScheme] = useState<SchemeRecord | null>(() =>
    focusedSchemeId
      ? SCHEMES_DATABASE.find((s) => s.id === focusedSchemeId) ?? null
      : null
  );

  useEffect(() => {
    if (focusedSchemeId) {
      const found = SCHEMES_DATABASE.find((s) => s.id === focusedSchemeId) ?? null;
      setDetailScheme(found);
      if (found) {
        onSchemeViewed(found.id);
      }
    }
  }, [focusedSchemeId]);

  const openDetails = (scheme: SchemeRecord) => {
    setDetailScheme(scheme);
    onSchemeViewed(scheme.id);
  };

  const closeDetails = () => {
    setDetailScheme(null);
    onClearFocusedScheme();
  };

  const toggleCompare = (schemeId: string) => {
    setCompareLimitNotice(false);
    setCompareIds((prev) => {
      if (prev.includes(schemeId)) {
        return prev.filter((id) => id !== schemeId);
      }
      if (prev.length >= 3) {
        setCompareLimitNotice(true);
        return prev;
      }
      return [...prev, schemeId];
    });
  };

  const situationAnalysis = searchQuery.trim()
    ? analyzeCitizenQuery(searchQuery, language)
    : null;

  const filteredSchemes = filterSchemes(SCHEMES_DATABASE, {
    query: searchQuery,
    state: selectedState,
    governmentLevel: selectedLevel,
    category: selectedCategory,
    beneficiaryGroup: selectedGroup,
  });

  const handleResetFilters = () => {
    onSearchQueryChange('');
    onSelectedCategoryChange('All');
    setSelectedState('All');
    setSelectedLevel('All');
    setSelectedGroup('All');
  };

  const handleSelectSuggestedCategory = (cat: QuickCategory) => {
    onSearchQueryChange('');
    setSelectedState('All');
    setSelectedLevel('All');
    setSelectedGroup('All');
    onSelectedCategoryChange(cat);
  };

  const profileEligibilityInput: EligibilityInput = {
    state: citizenProfile.state || '',
    ageGroup: citizenProfile.ageGroup || '',
    beneficiaryGroup: citizenProfile.beneficiaryGroup || '',
    annualIncomeRange: citizenProfile.annualIncomeRange || '',
    occupation: citizenProfile.occupation || '',
    educationLevel: citizenProfile.educationLevel || '',
    course: citizenProfile.course || '',
    institutionType: citizenProfile.institutionType || '',
    admissionStatus: citizenProfile.admissionStatus || '',
    housingStatus: citizenProfile.housingStatus || '',
  };

  const hasSavedProfileDetails = Boolean(
    citizenProfile.state ||
      citizenProfile.occupation ||
      citizenProfile.ageGroup ||
      citizenProfile.educationLevel ||
      citizenProfile.housingStatus ||
      citizenProfile.beneficiaryGroup
  );

  // Related verified schemes for smart no-results fallback (only when category or query yields partial support)
  const relatedSchemesForNoResults: SchemeRecord[] = (() => {
    if (filteredSchemes.length > 0) return [];
    const candidates = new Map<string, SchemeRecord>();
    if (situationAnalysis && situationAnalysis.matchedCategories.length > 0) {
      for (const s of SCHEMES_DATABASE) {
        if (
          situationAnalysis.matchedCategories.some(
            (cat) => s.category === cat || s.quickCategories.includes(cat)
          )
        ) {
          candidates.set(s.id, s);
        }
      }
    }
    if (candidates.size === 0 && selectedCategory !== 'All') {
      for (const s of SCHEMES_DATABASE) {
        if (
          s.category === selectedCategory ||
          s.quickCategories.includes(selectedCategory as QuickCategory)
        ) {
          candidates.set(s.id, s);
        }
      }
    }
    return Array.from(candidates.values()).slice(0, 3);
  })();

  const comparedSchemes = compareIds
    .map((id) => SCHEMES_DATABASE.find((s) => s.id === id))
    .filter((s): s is SchemeRecord => Boolean(s))
    .map((s) => getLocalizedScheme(s, language));

  if (detailScheme) {
    const localized = getLocalizedScheme(detailScheme, language);
    const journey = journeys.find((j) => j.schemeId === detailScheme.id);
    const isSaved = Boolean(journey);
    const collectedDocIds = journey?.collectedDocumentIds ?? [];

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <button
          type="button"
          onClick={closeDetails}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#30204D] hover:text-[#493264] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToDiscover}</span>
        </button>

        {/* Scheme Detail Header */}
        <div className="bg-white rounded-2xl border border-[#30204D]/12 shadow-sm p-6 sm:p-8 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#493264] font-medium mb-2">
              <span>{translateState(localized.state, language)}</span>
              <span aria-hidden="true">·</span>
              <span>{GOV_LEVEL_LABELS[language][localized.governmentLevel]}</span>
              <span aria-hidden="true">·</span>
              <span>{translateCategory(localized.category, language)}</span>
              {localized.academicYear && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {t.academicYear} {localized.academicYear}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#30204D] tracking-tight mb-3">
              {localized.officialName}
            </h1>

            <p className="text-sm sm:text-base text-[#292238]/80 leading-relaxed">
              {localized.description}
            </p>
          </div>

          <div className="space-y-1.5 text-xs sm:text-sm text-[#292238]/75 border-t border-[#30204D]/10 pt-4">
            <p>
              <strong className="font-semibold text-[#30204D]">{t.department}</strong>{' '}
              {localized.department}
            </p>
            <p>
              <strong className="font-semibold text-[#30204D]">{t.verificationStatus}</strong>{' '}
              {localized.verificationStatus}
            </p>
            <p className="tabular-nums">
              <strong className="font-semibold text-[#30204D]">{t.lastVerified}</strong>{' '}
              {localized.lastVerifiedDate} ·{' '}
              <span className="font-medium text-[#493264]">
                {localized.ruleConfidence === 'Official Portal Verified'
                  ? t.ruleConfVerified
                  : t.ruleConfNeeds}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#30204D]/10">
            <button
              type="button"
              onClick={() => onCheckEligibility(detailScheme.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>{t.checkEligibility}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleSaveScheme(detailScheme)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                isSaved
                  ? 'bg-[#EEE8F6] border-[#30204D]/30 text-[#30204D]'
                  : 'bg-white border-[#30204D]/20 text-[#30204D] hover:bg-[#EEE8F6]'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4" />
                  <span>{t.savedInJourney}</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>{t.saveScheme}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onAskAssistant(detailScheme.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4B99D]/35 text-[#30204D] text-sm font-semibold hover:bg-[#F4B99D]/55 transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t.askAssistant}</span>
            </button>
            <a
              href={detailScheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#30204D]/15 text-[#30204D] text-sm font-semibold hover:bg-[#EEE8F6] transition-colors whitespace-nowrap"
            >
              <span>{t.officialPortal}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Benefits & Beneficiary Groups */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#30204D]/10 p-6">
            <h2 className="font-display text-lg font-bold text-[#30204D] mb-4">
              {t.benefitsTitle}
            </h2>
            <ul className="space-y-4">
              {localized.benefits.map((b) => (
                <li key={b.title} className="flex items-start gap-3">
                  {b.confirmed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#30204D] shrink-0 mt-1" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#30204D]">{b.title}</p>
                    <p className="text-sm text-[#292238]/75 mt-0.5">{b.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-[#30204D]/10 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#30204D]">
              {t.beneficiaryGroupsTitle}
            </h2>
            <p className="text-sm text-[#292238]/80 leading-relaxed">
              {localized.targetBeneficiaries.join(' · ')}
            </p>
            <div className="rounded-xl bg-[#EEE8F6]/70 border border-[#30204D]/10 p-4 text-xs sm:text-sm text-[#292238]/80 leading-relaxed">
              {t.officialOrderNote}
            </div>
          </div>
        </div>

        {/* Eligibility Requirements */}
        <div className="bg-white rounded-2xl border border-[#30204D]/10 p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#30204D] mb-4">
            {t.eligibilityReqsTitle}
          </h2>
          <div className="divide-y divide-[#30204D]/10">
            {localized.eligibilityRules.map((rule) => (
              <div
                key={rule.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#30204D]">{rule.label}</p>
                  <p className="text-sm text-[#292238]/80">{rule.requirementText}</p>
                  <p className="text-xs text-[#493264]">{rule.confirmationNote}</p>
                </div>
                <span className="text-xs font-semibold whitespace-nowrap shrink-0 text-[#30204D]">
                  {rule.status === 'verified_in_record'
                    ? t.statusKnown
                    : rule.status === 'listed_in_record'
                      ? t.statusListed
                      : t.statusConfirm}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Scheme-Specific Document Checklist */}
        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm">
          <DocumentChecklist
            scheme={localized}
            collectedDocumentIds={collectedDocIds}
            onToggleDocument={(docId) => onToggleDocumentCollected(detailScheme, docId)}
            language={language}
            subtitle={t.checklistSubtitle(localized.officialName)}
          />
        </div>

        {/* Application Process & Official Source */}
        <div className="bg-white rounded-2xl border border-[#30204D]/10 p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#30204D]">
            {t.applicationProcessTitle}
          </h2>
          <ol className="space-y-3 text-sm text-[#292238]/85">
            {localized.applicationSteps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-lg bg-[#EEE8F6] text-[#30204D] font-semibold text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          <div className="pt-4 border-t border-[#30204D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#292238]/75">
            <span>
              {t.officialSource}{' '}
              <strong className="text-[#30204D]">{detailScheme.sourceUrl}</strong>
            </span>
            <a
              href={detailScheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#30204D] hover:underline"
            >
              <span>{t.applyOfficialPortal}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24">
      <div className="space-y-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#30204D] tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm sm:text-base text-[#292238]/75 mt-1">{t.subtitle}</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#30204D]/15 p-3 shadow-sm flex items-center gap-2.5">
          <Search className="w-5 h-5 text-[#493264] ml-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-transparent text-sm sm:text-base text-[#292238] placeholder:text-[#292238]/45 focus:outline-none py-1.5"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label={t.clearSearch}
              className="p-1.5 text-[#292238]/50 hover:text-[#30204D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {situationAnalysis && situationAnalysis.matchedCategories.length > 0 && (
          <div className="rounded-xl bg-[#EEE8F6] border border-[#30204D]/10 px-4 py-3 text-sm text-[#30204D]">
            <strong>{t.situationMatch}</strong>{' '}
            {getLocalizedSituationExplanation(
              situationAnalysis.matchedCategories,
              searchQuery,
              language
            )}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#30204D]/10 p-5">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#30204D]">
            <Filter className="w-4 h-4" />
            <span>{t.filtersTitle}</span>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-[#493264] hover:text-[#30204D] underline underline-offset-4 cursor-pointer"
          >
            {t.resetFilters}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="disc-state" className="block text-xs font-semibold text-[#292238]/75 mb-1.5">
              {t.stateLabel}
            </label>
            <select
              id="disc-state"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full rounded-xl border border-[#30204D]/15 bg-[#FBF9FC] px-3 py-2 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="All">{t.stateAll}</option>
              <option value="Telangana">{t.stateTelangana}</option>
              <option value="All India (including Telangana)">{t.stateCentral}</option>
            </select>
          </div>

          <div>
            <label htmlFor="disc-level" className="block text-xs font-semibold text-[#292238]/75 mb-1.5">
              {t.levelLabel}
            </label>
            <select
              id="disc-level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full rounded-xl border border-[#30204D]/15 bg-[#FBF9FC] px-3 py-2 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="All">{t.levelAll}</option>
              <option value="State Government">{t.levelState}</option>
              <option value="Central Government">{t.levelCentral}</option>
            </select>
          </div>

          <div>
            <label htmlFor="disc-category" className="block text-xs font-semibold text-[#292238]/75 mb-1.5">
              {t.categoryLabel}
            </label>
            <select
              id="disc-category"
              value={selectedCategory}
              onChange={(e) => onSelectedCategoryChange(e.target.value)}
              className="w-full rounded-xl border border-[#30204D]/15 bg-[#FBF9FC] px-3 py-2 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="All">{t.categoryAll}</option>
              {QUICK_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {translateCategory(cat.id, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="disc-group" className="block text-xs font-semibold text-[#292238]/75 mb-1.5">
              {t.beneficiaryLabel}
            </label>
            <select
              id="disc-group"
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full rounded-xl border border-[#30204D]/15 bg-[#FBF9FC] px-3 py-2 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
            >
              <option value="All">{t.groupAll}</option>
              <option value="SC">{translateOption('SC', language)}</option>
              <option value="ST">{translateOption('ST', language)}</option>
              <option value="BC">{translateOption('BC', language)}</option>
              <option value="Minority">{translateOption('Minority', language)}</option>
              <option value="Disabilities">{t.groupPwd}</option>
              <option value="Farmer">{t.groupFarmer}</option>
              <option value="Senior">{t.groupSenior}</option>
              <option value="Women">{t.groupWomen}</option>
              <option value="Unemployed">{t.groupUnemployed}</option>
            </select>
          </div>
        </div>
      </div>

      {compareLimitNotice && (
        <div
          role="status"
          className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-900 flex items-center justify-between gap-2"
        >
          <span>{t.compareLimit}</span>
          <button
            type="button"
            onClick={() => setCompareLimitNotice(false)}
            className="text-amber-800 hover:text-amber-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <p className="text-sm text-[#292238]/75 tabular-nums">
        {t.showingCount(filteredSchemes.length)}
      </p>

      {/* Smart No-Results Experience */}
      {filteredSchemes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-10 max-w-4xl mx-auto space-y-6">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <HelpCircle className="w-8 h-8 text-[#493264] mx-auto" />
            <h2 className="font-display text-xl font-bold text-[#30204D]">
              {t.noMatchesTitle}
            </h2>
            <p className="text-sm text-[#292238]/75">{t.noMatchesDesc}</p>
            <p className="text-sm font-medium text-[#30204D] pt-1">{t.noMatchesQuestion}</p>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#493264] text-center">
              {t.noMatchesCategoriesTitle}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectSuggestedCategory(cat.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#EEE8F6] text-[#30204D] text-xs font-semibold hover:bg-[#30204D] hover:text-white transition-colors cursor-pointer"
                >
                  {translateCategory(cat.id, language)}
                </button>
              ))}
            </div>
          </div>

          {relatedSchemesForNoResults.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#30204D]/10">
              <p className="text-xs font-semibold text-[#493264]">
                {t.noMatchesRelatedTitle}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {relatedSchemesForNoResults.map((raw) => {
                  const loc = getLocalizedScheme(raw, language);
                  return (
                    <div
                      key={loc.id}
                      className="rounded-xl border border-[#30204D]/12 bg-[#FBF9FC] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <p className="text-[11px] font-medium text-[#493264]">
                          {GOV_LEVEL_LABELS[language][loc.governmentLevel]} ·{' '}
                          {translateCategory(loc.category, language)}
                        </p>
                        <p className="font-display text-sm font-bold text-[#30204D] mt-0.5">
                          {loc.officialName}
                        </p>
                        <p className="text-xs text-[#292238]/75 mt-1 line-clamp-2">
                          {loc.shortDescription}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDetails(raw)}
                        className="text-xs font-semibold text-[#30204D] hover:underline text-left cursor-pointer"
                      >
                        {t.viewDetails} →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
            >
              {t.resetAllBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSchemes.map((rawScheme) => {
            const scheme = getLocalizedScheme(rawScheme, language);
            const isCompared = compareIds.includes(rawScheme.id);

            // Meaningful match & missing-information explanation (no misleading match %)
            const profileEval = hasSavedProfileDetails
              ? evaluateLocalizedEligibility(rawScheme, profileEligibilityInput, language)
              : null;

            const showMatchBox =
              Boolean(searchQuery.trim()) ||
              selectedCategory !== 'All' ||
              Boolean(profileEval && (profileEval.matchedConditions.length > 0 || profileEval.missingInformation.length > 0));

            return (
              <article
                key={rawScheme.id}
                className="bg-white rounded-2xl border border-[#30204D]/12 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-[#30204D]/25 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#493264]">
                    <span>{translateCategory(scheme.category, language)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{GOV_LEVEL_LABELS[language][scheme.governmentLevel]}</span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#30204D] tracking-tight">
                    {scheme.officialName}
                  </h2>

                  <p className="text-sm text-[#292238]/80 leading-relaxed line-clamp-2">
                    {scheme.shortDescription}
                  </p>

                  {showMatchBox && (
                    <div className="rounded-xl bg-[#FBF9FC] border border-[#30204D]/10 px-3.5 py-2.5 text-xs space-y-1">
                      {(searchQuery.trim() || selectedCategory !== 'All') && (
                        <p className="text-[#30204D]">
                          <strong className="font-semibold">{t.whyMatchedPrefix}</strong>{' '}
                          {translateCategory(scheme.category, language)} (
                          {translateState(scheme.state, language)})
                        </p>
                      )}
                      {profileEval && profileEval.matchedConditions.length > 0 && (
                        <p className="text-emerald-900">
                          <strong className="font-semibold">{t.matchedProfileLabel}</strong>{' '}
                          {profileEval.matchedConditions
                            .slice(0, 2)
                            .map((m) => m.label)
                            .join(', ')}
                        </p>
                      )}
                      {profileEval && profileEval.missingInformation.length > 0 && (
                        <p className="text-[#292238]/75">
                          <strong className="font-semibold text-[#493264]">
                            {t.missingProfileLabel}
                          </strong>{' '}
                          {profileEval.missingInformation
                            .slice(0, 2)
                            .map((m) => m.label)
                            .join(', ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#30204D]/10">
                  <button
                    type="button"
                    onClick={() => openDetails(rawScheme)}
                    className="px-4 py-2 rounded-xl bg-[#30204D] text-white text-xs sm:text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
                  >
                    {t.viewDetails}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(rawScheme.id)}
                    aria-pressed={isCompared}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      isCompared
                        ? 'bg-[#EEE8F6] border-[#30204D]/35 text-[#30204D]'
                        : 'bg-white border-[#30204D]/15 text-[#292238]/80 hover:bg-[#EEE8F6]/60'
                    }`}
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    <span>{isCompared ? t.compareAdded : t.compareAdd}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl bg-[#30204D] text-white rounded-2xl px-4 py-3 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold tabular-nums">
            {t.compareBarTitle(compareIds.length)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-white/80 hover:text-white cursor-pointer"
            >
              {t.compareClearBtn}
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F4B99D] text-[#30204D] text-xs sm:text-sm font-bold hover:bg-[#F4B99D]/90 transition-colors cursor-pointer"
            >
              <GitCompareArrows className="w-4 h-4" />
              <span>{t.compareNowBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* Scheme Comparison Modal */}
      {compareOpen && comparedSchemes.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.compareModalTitle}
          className="fixed inset-0 z-50 bg-[#292238]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#30204D]/15 shadow-2xl max-w-6xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#30204D]/10 flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-[#30204D]">
                {t.compareModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label={t.compareCloseBtn}
                className="p-2 rounded-xl hover:bg-[#EEE8F6] text-[#30204D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-auto p-6">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#30204D]/15">
                    <th className="py-3 pr-4 font-semibold text-[#493264] w-40 align-top">
                      {t.compareFieldLabel}
                    </th>
                    {comparedSchemes.map((s) => (
                      <th key={s.id} className="py-3 px-3 align-top">
                        <p className="text-[11px] font-medium text-[#493264]">
                          {GOV_LEVEL_LABELS[language][s.governmentLevel]} ·{' '}
                          {translateCategory(s.category, language)}
                        </p>
                        <p className="font-display text-base font-bold text-[#30204D] mt-0.5">
                          {s.officialName}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#30204D]/10">
                  <tr>
                    <td className="py-4 pr-4 font-semibold text-[#30204D] align-top">
                      {t.compareBenefits}
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="py-4 px-3 align-top text-[#292238]/85">
                        <ul className="list-disc pl-4 space-y-1">
                          {s.benefits.map((b) => (
                            <li key={b.title}>
                              <strong className="text-[#30204D]">{b.title}:</strong> {b.detail}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-semibold text-[#30204D] align-top">
                      {t.compareEligibility}
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="py-4 px-3 align-top text-[#292238]/85">
                        <ul className="list-disc pl-4 space-y-1">
                          {s.eligibilityRules.map((r) => (
                            <li key={r.id}>{r.requirementText}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-semibold text-[#30204D] align-top">
                      {t.compareDocuments}
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="py-4 px-3 align-top text-[#292238]/85">
                        <ul className="list-disc pl-4 space-y-1">
                          {s.requiredDocuments.map((d) => (
                            <li key={d.id}>{d.label}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-semibold text-[#30204D] align-top">
                      {t.compareSteps}
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="py-4 px-3 align-top text-[#292238]/85">
                        <ol className="list-decimal pl-4 space-y-1">
                          {s.applicationSteps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-semibold text-[#30204D] align-top">
                      {t.comparePortal}
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="py-4 px-3 align-top">
                        <a
                          href={s.officialApplicationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#30204D] underline decoration-[#F4B99D] decoration-2 underline-offset-4 hover:text-[#493264]"
                        >
                          <span>{t.officialPortal}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
