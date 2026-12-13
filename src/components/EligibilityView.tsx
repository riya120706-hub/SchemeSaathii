import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  ADMISSION_STATUS_OPTIONS,
  AGE_GROUPS,
  BENEFICIARY_GROUPS,
  EDUCATION_LEVELS,
  HOUSING_STATUS_OPTIONS,
  INCOME_RANGES,
  INDIAN_STATES,
  OCCUPATIONS,
  SCHEMES_DATABASE,
} from '../data/schemes';
import { evaluateLocalizedEligibility } from '../i18n/schemeContent';
import {
  getUiText,
  GOV_LEVEL_LABELS,
  OUTCOME_LABELS,
  translateCategory,
  translateOption,
  translateState,
} from '../i18n/translations';
import type {
  EligibilityEvaluationResult,
  EligibilityFieldKey,
  EligibilityInput,
  LanguageCode,
  SchemeRecord,
} from '../types/scheme';

interface EligibilityViewProps {
  language: LanguageCode;
  selectedSchemeId: string;
  onSelectSchemeId: (id: string) => void;
  initialInput: EligibilityInput;
  onUpdateInput: (input: EligibilityInput) => void;
  savedSchemeIds: string[];
  onSaveWithEligibility: (
    scheme: SchemeRecord,
    result: EligibilityEvaluationResult,
    navigateToChecklist?: boolean
  ) => void;
  onAskAssistant: (schemeId: string) => void;
}

const OPTIONAL_FIELDS = new Set<EligibilityFieldKey>([
  'beneficiaryGroup',
  'annualIncomeRange',
  'course',
  'institutionType',
]);

export function EligibilityView({
  language,
  selectedSchemeId,
  onSelectSchemeId,
  initialInput,
  onUpdateInput,
  savedSchemeIds,
  onSaveWithEligibility,
  onAskAssistant,
}: EligibilityViewProps) {
  const t = getUiText(language).eligibility;
  const outcomeLabels = OUTCOME_LABELS[language];

  const [formInput, setFormInput] = useState<EligibilityInput>(initialInput);
  const [result, setResult] = useState<EligibilityEvaluationResult | null>(null);
  const [editSavedMode, setEditSavedMode] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const scheme =
    SCHEMES_DATABASE.find((s) => s.id === selectedSchemeId) ?? SCHEMES_DATABASE[0];
  const isSaved = savedSchemeIds.includes(scheme.id);

  // Snapshot which relevant fields were already provided in saved profile when entering/switching schemes
  const [preFilledFields, setPreFilledFields] = useState<EligibilityFieldKey[]>(() =>
    scheme.relevantQuestionFields.filter((f) => Boolean(initialInput[f]?.trim()))
  );

  useEffect(() => {
    setFormInput(initialInput);
  }, [initialInput]);

  useEffect(() => {
    setPreFilledFields(
      scheme.relevantQuestionFields.filter((f) => Boolean(initialInput[f]?.trim()))
    );
    setStepIndex(0);
    setEditSavedMode(false);
    setResult(null);
  }, [scheme.id]);

  useEffect(() => {
    if (result) {
      setResult(evaluateLocalizedEligibility(scheme, formInput, language));
    }
  }, [language]);

  const preFilledSet = new Set(preFilledFields);
  const savedRelevantFields = scheme.relevantQuestionFields.filter((f) => preFilledSet.has(f));
  const missingRelevantFields = scheme.relevantQuestionFields.filter(
    (f) => !preFilledSet.has(f)
  );

  // Group missing questions 2 at a time
  const questionSteps: EligibilityFieldKey[][] = [];
  for (let i = 0; i < missingRelevantFields.length; i += 2) {
    questionSteps.push(missingRelevantFields.slice(i, i + 2));
  }

  const safeStepIndex =
    questionSteps.length > 0 ? Math.min(stepIndex, questionSteps.length - 1) : 0;
  const currentStepFields = questionSteps[safeStepIndex] ?? [];
  const isLastStep = questionSteps.length === 0 || safeStepIndex >= questionSteps.length - 1;

  const updateField = (field: keyof EligibilityInput, value: string) => {
    const next = { ...formInput, [field]: value };
    setFormInput(next);
    onUpdateInput(next);
  };

  const handleAnalyze = () => {
    const evaluation = evaluateLocalizedEligibility(scheme, formInput, language);
    setResult(evaluation);
  };

  const handleReset = () => {
    const cleared: EligibilityInput = {
      state: '',
      ageGroup: '',
      beneficiaryGroup: '',
      annualIncomeRange: '',
      occupation: '',
      educationLevel: '',
      course: '',
      institutionType: '',
      admissionStatus: '',
      housingStatus: '',
    };
    setFormInput(cleared);
    onUpdateInput(cleared);
    setPreFilledFields([]);
    setStepIndex(0);
    setEditSavedMode(false);
    setResult(null);
  };

  const getFieldLabel = (field: EligibilityFieldKey): string => t.fields[field];

  const getDisplayValue = (field: EligibilityFieldKey): string => {
    const val = formInput[field];
    if (!val) return '';
    if (field === 'state') return translateState(val, language);
    return translateOption(val, language);
  };

  const renderFieldControl = (field: EligibilityFieldKey) => {
    const whyText = t.whyAsked[field];

    return (
      <div key={field} className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`elig-${field}`}
            className="block text-xs sm:text-sm font-semibold text-[#30204D]"
          >
            {getFieldLabel(field)}
          </label>
          {OPTIONAL_FIELDS.has(field) && !formInput[field] && (
            <button
              type="button"
              onClick={() => {
                if (field === 'beneficiaryGroup') {
                  updateField('beneficiaryGroup', 'Prefer not to say / Unsure');
                } else if (field === 'annualIncomeRange') {
                  updateField('annualIncomeRange', 'Not sure / Need to verify');
                }
              }}
              className="text-xs font-medium text-[#493264] hover:underline cursor-pointer"
            >
              {field === 'beneficiaryGroup' || field === 'annualIncomeRange'
                ? t.skipOptionalBtn
                : null}
            </button>
          )}
        </div>

        {field === 'state' && (
          <select
            id="elig-state"
            value={formInput.state}
            onChange={(e) => updateField('state', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectState}</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {translateState(st, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'ageGroup' && (
          <select
            id="elig-ageGroup"
            value={formInput.ageGroup}
            onChange={(e) => updateField('ageGroup', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectAge}</option>
            {AGE_GROUPS.map((a) => (
              <option key={a} value={a}>
                {translateOption(a, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'housingStatus' && (
          <select
            id="elig-housingStatus"
            value={formInput.housingStatus}
            onChange={(e) => updateField('housingStatus', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectHousing}</option>
            {HOUSING_STATUS_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {translateOption(h, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'occupation' && (
          <select
            id="elig-occupation"
            value={formInput.occupation}
            onChange={(e) => updateField('occupation', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectOccupation}</option>
            {OCCUPATIONS.map((occ) => (
              <option key={occ} value={occ}>
                {translateOption(occ, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'beneficiaryGroup' && (
          <select
            id="elig-beneficiaryGroup"
            value={formInput.beneficiaryGroup}
            onChange={(e) => updateField('beneficiaryGroup', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectCategory}</option>
            {BENEFICIARY_GROUPS.map((g) => (
              <option key={g} value={g}>
                {translateOption(g, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'educationLevel' && (
          <select
            id="elig-educationLevel"
            value={formInput.educationLevel}
            onChange={(e) => updateField('educationLevel', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectEducation}</option>
            {EDUCATION_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {translateOption(lvl, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'course' && (
          <input
            id="elig-course"
            type="text"
            maxLength={120}
            value={formInput.course}
            onChange={(e) => updateField('course', e.target.value)}
            placeholder={t.fields.coursePlaceholder}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          />
        )}

        {field === 'institutionType' && (
          <input
            id="elig-institutionType"
            type="text"
            maxLength={120}
            value={formInput.institutionType}
            onChange={(e) => updateField('institutionType', e.target.value)}
            placeholder={t.fields.institutionPlaceholder}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          />
        )}

        {field === 'admissionStatus' && (
          <select
            id="elig-admissionStatus"
            value={formInput.admissionStatus}
            onChange={(e) => updateField('admissionStatus', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectAdmission}</option>
            {ADMISSION_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {translateOption(opt, language)}
              </option>
            ))}
          </select>
        )}

        {field === 'annualIncomeRange' && (
          <select
            id="elig-annualIncomeRange"
            value={formInput.annualIncomeRange}
            onChange={(e) => updateField('annualIncomeRange', e.target.value)}
            className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] px-4 py-2.5 text-sm text-[#292238] focus:outline-none focus:ring-2 focus:ring-[#493264]"
          >
            <option value="">{t.fields.selectIncome}</option>
            {INCOME_RANGES.map((inc) => (
              <option key={inc} value={inc}>
                {translateOption(inc, language)}
              </option>
            ))}
          </select>
        )}

        <p className="text-xs text-[#292238]/65 leading-snug">{whyText}</p>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#30204D] tracking-tight">
          {t.title}
        </h1>
        <p className="text-sm sm:text-base text-[#292238]/75 mt-1 max-w-2xl">
          {t.subtitle}
        </p>
      </div>

      {/* Scheme Selector */}
      <div className="bg-white rounded-2xl border border-[#30204D]/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <label
            htmlFor="eligibility-scheme-select"
            className="block text-xs font-semibold text-[#493264]"
          >
            {t.selectSchemeLabel}
          </label>
          <select
            id="eligibility-scheme-select"
            value={scheme.id}
            onChange={(e) => {
              onSelectSchemeId(e.target.value);
              setResult(null);
            }}
            className="w-full font-display text-base sm:text-lg font-bold text-[#30204D] bg-transparent focus:outline-none cursor-pointer"
          >
            {SCHEMES_DATABASE.map((s) => (
              <option key={s.id} value={s.id}>
                {s.officialName} ({translateCategory(s.category, language)} ·{' '}
                {GOV_LEVEL_LABELS[language][s.governmentLevel]})
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-[#493264] font-medium shrink-0 tabular-nums">
          {t.relevantQuestions(scheme.relevantQuestionFields.length)}
        </span>
      </div>

      {/* Reused Saved Profile Summary */}
      <div className="bg-[#EEE8F6]/70 rounded-2xl border border-[#30204D]/12 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-bold text-[#30204D] inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#30204D]" />
            <span>{t.reusedTitle}</span>
          </p>
          {savedRelevantFields.length > 0 && (
            <button
              type="button"
              onClick={() => setEditSavedMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30204D] hover:underline cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editSavedMode ? t.reusedDoneBtn : t.reusedEditBtn}</span>
            </button>
          )}
        </div>

        {savedRelevantFields.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#292238]/75">{t.reusedEmpty}</p>
        ) : editSavedMode ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {savedRelevantFields.map((field) => renderFieldControl(field))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {savedRelevantFields.map((field) => (
              <span
                key={field}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#30204D]/12 px-3 py-1.5 text-xs text-[#292238]"
              >
                <strong className="font-semibold text-[#30204D]">{getFieldLabel(field)}:</strong>
                <span>{getDisplayValue(field)}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Step-by-Step Missing Scheme-Specific Questions (1-2 at a time) */}
      <div className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm space-y-6">
        {questionSteps.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm sm:text-base font-semibold text-[#30204D]">
              {t.allSavedReady}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#493264]">
                <span className="tabular-nums">
                  {t.missingStepCounter(safeStepIndex + 1, questionSteps.length)}
                </span>
                <span className="tabular-nums">
                  {Math.round(((safeStepIndex + 1) / questionSteps.length) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 bg-[#EEE8F6] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#30204D] transition-all duration-300 rounded-full"
                  style={{
                    width: `${Math.round(((safeStepIndex + 1) / questionSteps.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {currentStepFields.map((field) => renderFieldControl(field))}
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#30204D]/10">
          <div className="flex items-center gap-2">
            {questionSteps.length > 1 && safeStepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#30204D]/20 text-sm font-semibold text-[#30204D] hover:bg-[#EEE8F6] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.prevStepBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-[#292238]/70 hover:text-[#30204D] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.resetBtn}</span>
            </button>
          </div>

          {isLastStep ? (
            <button
              type="button"
              onClick={handleAnalyze}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
            >
              <span>{t.analyzeBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setStepIndex((prev) => Math.min(questionSteps.length - 1, prev + 1))
              }
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
            >
              <span>{t.nextStepBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <section
          aria-live="polite"
          className="bg-white rounded-2xl border border-[#30204D]/15 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-[#30204D]/10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-sm font-bold">
                {result.outcome === 'Potential Match' && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{outcomeLabels['Potential Match']}</span>
                  </span>
                )}
                {result.outcome === 'More Information Needed' && (
                  <span className="inline-flex items-center gap-1.5 text-amber-800">
                    <HelpCircle className="w-5 h-5" />
                    <span>{outcomeLabels['More Information Needed']}</span>
                  </span>
                )}
                {result.outcome === 'Potentially Not Eligible' && (
                  <span className="inline-flex items-center gap-1.5 text-rose-800">
                    <XCircle className="w-5 h-5" />
                    <span>{outcomeLabels['Potentially Not Eligible']}</span>
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#30204D]">
                {result.schemeName}
              </h2>
              <p className="text-sm text-[#292238]/80 leading-relaxed max-w-3xl">
                {result.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onSaveWithEligibility(scheme, result, true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>{t.saveAndChecklistBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onSaveWithEligibility(scheme, result, false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEE8F6] text-[#30204D] text-sm font-semibold hover:bg-[#F4B99D]/45 transition-colors cursor-pointer"
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4" />
                    <span>{t.updateJourneyResult}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>{t.saveSchemeResult}</span>
                  </>
                )}
              </button>
              <a
                href={scheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#30204D]/15 text-[#30204D] text-sm font-semibold hover:bg-[#EEE8F6] transition-colors"
              >
                <span>{t.officialPortal}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl bg-[#FBF9FC] border border-[#30204D]/10 p-5">
              <h3 className="font-display text-sm font-bold text-emerald-900 flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t.matchedTitle(result.matchedConditions.length)}</span>
              </h3>
              {result.matchedConditions.length === 0 ? (
                <p className="text-xs text-[#292238]/65">{t.noneMatched}</p>
              ) : (
                <ul className="space-y-3 text-xs sm:text-sm">
                  {result.matchedConditions.map((item) => (
                    <li key={item.id}>
                      <p className="font-semibold text-[#30204D]">{item.label}</p>
                      <p className="text-[#292238]/75 mt-0.5">{item.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-[#FBF9FC] border border-[#30204D]/10 p-5">
              <h3 className="font-display text-sm font-bold text-rose-900 flex items-center gap-2 mb-3">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{t.unmetTitle(result.unmetConditions.length)}</span>
              </h3>
              {result.unmetConditions.length === 0 ? (
                <p className="text-xs text-[#292238]/65">{t.noneUnmet}</p>
              ) : (
                <ul className="space-y-3 text-xs sm:text-sm">
                  {result.unmetConditions.map((item) => (
                    <li key={item.id}>
                      <p className="font-semibold text-[#30204D]">{item.label}</p>
                      <p className="text-[#292238]/75 mt-0.5">{item.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-[#FBF9FC] border border-[#30204D]/10 p-5">
              <h3 className="font-display text-sm font-bold text-amber-900 flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {t.confirmTitle(
                    result.missingInformation.length + result.officialConfirmationRequired.length
                  )}
                </span>
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm">
                {result.missingInformation.map((item) => (
                  <li key={item.id}>
                    <p className="font-semibold text-[#30204D]">
                      {t.missingPrefix} {item.label}
                    </p>
                    <p className="text-[#292238]/75 mt-0.5">{item.explanation}</p>
                  </li>
                ))}
                {result.officialConfirmationRequired.map((item) => (
                  <li key={item.id}>
                    <p className="font-semibold text-[#493264]">
                      {t.confirmPrefix} {item.label}
                    </p>
                    <p className="text-[#292238]/75 mt-0.5">{item.explanation}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#30204D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#292238]/75">
            <span>{t.finalDecisionNotice}</span>
            <button
              type="button"
              onClick={() => onAskAssistant(scheme.id)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30204D] hover:underline cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t.askAiBtn}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
