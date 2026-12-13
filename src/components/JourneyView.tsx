import { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Info,
  MessageSquare,
  Save,
  Trash2,
} from 'lucide-react';
import { JOURNEY_STAGES, SCHEMES_DATABASE } from '../data/schemes';
import {
  evaluateLocalizedEligibility,
  getLocalizedScheme,
} from '../i18n/schemeContent';
import {
  getUiText,
  GOV_LEVEL_LABELS,
  OUTCOME_LABELS,
  STAGE_LABELS,
  translateCategory,
  translateState,
} from '../i18n/translations';
import type {
  CitizenProfile,
  EligibilityInput,
  JourneyStage,
  LanguageCode,
  NavSection,
  SavedSchemeJourney,
  SchemeRecord,
} from '../types/scheme';
import { DocumentChecklist } from './DocumentChecklist';

interface JourneyViewProps {
  language: LanguageCode;
  citizenProfile: CitizenProfile;
  journeys: SavedSchemeJourney[];
  onChangeStage: (schemeId: string, stage: JourneyStage) => void;
  onToggleDocumentCollected: (scheme: SchemeRecord, docId: string) => void;
  onSaveNotes: (schemeId: string, notes: string) => void;
  onRemoveScheme: (schemeId: string) => void;
  onCheckEligibility: (schemeId: string) => void;
  onOpenSchemeDetail: (schemeId: string) => void;
  onAskAssistant: (schemeId: string) => void;
  onNavigate: (section: NavSection) => void;
}

function getNextRecommendedAction(
  journey: SavedSchemeJourney,
  scheme: SchemeRecord,
  language: LanguageCode
): string {
  const actions = getUiText(language).journey.actions;
  const totalDocs = scheme.requiredDocuments.length;
  const collected = journey.collectedDocumentIds.filter((id) =>
    scheme.requiredDocuments.some((d) => d.id === id)
  ).length;
  const remaining = Math.max(0, totalDocs - collected);

  if (journey.stage === 'Completed') {
    return actions.completed;
  }
  if (journey.stage === 'Application Submitted') {
    return actions.submitted;
  }
  if (!journey.latestEligibilityOutcome) {
    return actions.runCheck;
  }
  if (remaining > 0) {
    return actions.collectRemaining(remaining);
  }
  return actions.readyAllDocs(totalDocs);
}

export function JourneyView({
  language,
  citizenProfile,
  journeys,
  onChangeStage,
  onToggleDocumentCollected,
  onSaveNotes,
  onRemoveScheme,
  onCheckEligibility,
  onOpenSchemeDetail,
  onAskAssistant,
  onNavigate,
}: JourneyViewProps) {
  const t = getUiText(language).journey;
  const stageLabels = STAGE_LABELS[language];
  const outcomeLabels = OUTCOME_LABELS[language];

  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const getNoteValue = (journey: SavedSchemeJourney) =>
    draftNotes[journey.schemeId] !== undefined
      ? draftNotes[journey.schemeId]
      : journey.notes;

  const profileInput: EligibilityInput = {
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#30204D] tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm sm:text-base text-[#292238]/80 mt-1">{t.subtitle}</p>
        </div>

        <div className="rounded-xl bg-[#EEE8F6]/70 border border-[#30204D]/10 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#30204D]">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>{t.trackingNoticePrefix}</strong> {t.trackingNoticeBody}
          </span>
        </div>
      </div>

      {/* Empty State or Saved Scheme Journeys */}
      {journeys.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-10 sm:p-14 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#EEE8F6] text-[#30204D] flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#30204D] mb-2">
            {t.emptyTitle}
          </h2>
          <p className="text-sm text-[#292238]/75 leading-relaxed mb-6">{t.emptyDesc}</p>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="px-6 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
          >
            {t.browseDiscoverBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {journeys.map((journey) => {
            const rawScheme =
              SCHEMES_DATABASE.find((s) => s.id === journey.schemeId) ??
              SCHEMES_DATABASE[0];
            const scheme = getLocalizedScheme(rawScheme, language);

            const currentNote = getNoteValue(journey);
            const hasUnsavedNote =
              draftNotes[journey.schemeId] !== undefined &&
              draftNotes[journey.schemeId] !== journey.notes;

            const nextAction = getNextRecommendedAction(journey, rawScheme, language);
            const liveProfileEval = evaluateLocalizedEligibility(
              rawScheme,
              profileInput,
              language
            );

            return (
              <article
                key={journey.schemeId}
                className="bg-white rounded-2xl border border-[#30204D]/12 p-6 sm:p-8 shadow-sm space-y-6"
              >
                {/* Scheme Title & Quick Actions */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#30204D]/10">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#493264] font-medium">
                      <span>{GOV_LEVEL_LABELS[language][scheme.governmentLevel]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{translateCategory(scheme.category, language)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{translateState(scheme.state, language)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenSchemeDetail(scheme.id)}
                      className="text-left font-display text-2xl font-bold text-[#30204D] hover:underline cursor-pointer"
                    >
                      {scheme.officialName}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAskAssistant(scheme.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEE8F6] text-[#30204D] text-xs sm:text-sm font-semibold hover:bg-[#F4B99D]/45 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{t.askAiBtn}</span>
                    </button>
                    <a
                      href={scheme.officialApplicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#30204D] text-white text-xs sm:text-sm font-semibold hover:bg-[#493264] transition-colors"
                    >
                      <span>{t.officialPortal}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Progress Stages */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#493264]">
                      {t.stageHeader}
                    </span>
                    <span className="text-xs text-[#292238]/65">{t.selfConfirmedHint}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {JOURNEY_STAGES.map((stageName, idx) => {
                      const active = journey.stage === stageName;
                      return (
                        <button
                          key={stageName}
                          type="button"
                          onClick={() => onChangeStage(journey.schemeId, stageName)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#30204D] border-[#30204D] text-white'
                              : 'bg-[#FBF9FC] border-[#30204D]/15 text-[#292238]/80 hover:bg-[#EEE8F6]'
                          }`}
                        >
                          <span className="tabular-nums opacity-75 mr-1">{idx + 1}.</span>
                          {stageLabels[stageName] ?? stageName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* A. Eligibility Status */}
                <section className="rounded-xl bg-[#EEE8F6]/55 border border-[#30204D]/10 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-base font-bold text-[#30204D]">
                      {t.secAEligibility}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onCheckEligibility(scheme.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30204D] hover:underline cursor-pointer"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>
                        {journey.latestEligibilityOutcome ? t.recheckBtn : t.checkNowBtn}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {journey.latestEligibilityOutcome ? (
                    <div className="space-y-1.5">
                      <p className="text-xs sm:text-sm font-bold text-[#30204D] inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#30204D]" />
                        <span>
                          {t.latestEligibilityLabel}{' '}
                          {outcomeLabels[journey.latestEligibilityOutcome] ??
                            journey.latestEligibilityOutcome}
                        </span>
                      </p>
                      <p className="text-xs sm:text-sm text-[#292238]/80">
                        {journey.latestEligibilitySummary || liveProfileEval.summary}
                      </p>
                      {liveProfileEval.missingInformation.length > 0 && (
                        <p className="text-xs text-[#493264]">
                          {liveProfileEval.missingInformation.map((m) => m.label).join(' · ')}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <p className="text-xs sm:text-sm text-[#292238]/80">{t.notCheckedYet}</p>
                      {liveProfileEval.missingInformation.length > 0 && (
                        <p className="text-xs text-[#493264]">
                          {liveProfileEval.missingInformation.map((m) => m.label).join(' · ')}
                        </p>
                      )}
                    </div>
                  )}
                </section>

                {/* B. Document Checklist & C. Next Steps */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* B. Document Checklist */}
                  <section className="lg:col-span-7 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#30204D]">
                      {t.secBDocuments}
                    </h2>
                    <DocumentChecklist
                      scheme={scheme}
                      collectedDocumentIds={journey.collectedDocumentIds}
                      onToggleDocument={(docId) =>
                        onToggleDocumentCollected(rawScheme, docId)
                      }
                      language={language}
                      compact
                    />
                  </section>

                  {/* C. Next Steps */}
                  <section className="lg:col-span-5 space-y-5">
                    <h2 className="font-display text-base font-bold text-[#30204D]">
                      {t.secCNextSteps}
                    </h2>

                    <div className="rounded-xl bg-[#F4B99D]/25 border border-[#30204D]/12 p-4 text-xs sm:text-sm text-[#30204D]">
                      <p className="font-semibold mb-1">{t.nextActionLabel}</p>
                      <p className="text-[#292238] leading-relaxed">{nextAction}</p>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-sm font-bold text-[#30204D]">
                        {t.applicationStepsTitle}
                      </h3>
                      <ol className="space-y-1.5 text-xs sm:text-sm text-[#292238]/80 list-decimal pl-4 leading-relaxed">
                        {scheme.applicationSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#30204D]/10">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor={`notes-${journey.schemeId}`}
                          className="font-display text-sm font-bold text-[#30204D]"
                        >
                          {t.notesLabel}
                        </label>
                        <span className="text-xs text-[#292238]/60 tabular-nums">
                          {currentNote.length}/2000
                        </span>
                      </div>
                      <textarea
                        id={`notes-${journey.schemeId}`}
                        rows={3}
                        maxLength={2000}
                        value={currentNote}
                        onChange={(e) =>
                          setDraftNotes((prev) => ({
                            ...prev,
                            [journey.schemeId]: e.target.value,
                          }))
                        }
                        placeholder={t.notesPlaceholder}
                        className="w-full rounded-xl border border-[#30204D]/20 bg-[#FBF9FC] p-3 text-xs sm:text-sm text-[#292238] placeholder:text-[#292238]/40 focus:outline-none focus:ring-2 focus:ring-[#493264]"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSaveNotes(journey.schemeId, currentNote);
                            setDraftNotes((prev) => {
                              const next = { ...prev };
                              delete next[journey.schemeId];
                              return next;
                            });
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#30204D] text-white text-xs font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
                        >
                          {hasUnsavedNote ? (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              <span>{t.saveNotesBtn}</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.savedBtn}</span>
                            </>
                          )}
                        </button>

                        {confirmRemoveId === journey.schemeId ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onRemoveScheme(journey.schemeId);
                                setConfirmRemoveId(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                            >
                              {t.confirmRemoveBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(null)}
                              className="px-2 py-1.5 text-xs text-[#292238]/75 cursor-pointer"
                            >
                              {t.cancelBtn}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(journey.schemeId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.removeBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </section>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
