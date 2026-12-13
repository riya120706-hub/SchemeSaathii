import { Check, CheckCircle2, Circle } from 'lucide-react';
import { getUiText } from '../i18n/translations';
import type { LanguageCode, SchemeRecord } from '../types/scheme';

interface DocumentChecklistProps {
  scheme: SchemeRecord;
  collectedDocumentIds: string[];
  onToggleDocument: (docId: string) => void;
  language: LanguageCode;
  subtitle?: string;
  compact?: boolean;
}

export function DocumentChecklist({
  scheme,
  collectedDocumentIds,
  onToggleDocument,
  language,
  subtitle,
  compact = false,
}: DocumentChecklistProps) {
  const t = getUiText(language).checklist;
  const totalDocs = scheme.requiredDocuments.length;
  const collectedCount = scheme.requiredDocuments.filter((d) =>
    collectedDocumentIds.includes(d.id)
  ).length;
  const docPercent = totalDocs > 0 ? Math.round((collectedCount / totalDocs) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2
            className={`font-display font-bold text-[#30204D] ${
              compact ? 'text-base' : 'text-lg'
            }`}
          >
            {t.title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#292238]/75 mt-0.5">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs sm:text-sm font-bold text-[#30204D] tabular-nums">
            {t.progressText(collectedCount, totalDocs)}
          </span>
          <span className="text-xs font-semibold text-[#493264] tabular-nums">
            ({docPercent}%)
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={docPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t.progressText(collectedCount, totalDocs)}
        className="w-full h-2.5 bg-[#EEE8F6] rounded-full overflow-hidden"
      >
        <div
          className="h-full bg-[#30204D] transition-all duration-300 rounded-full"
          style={{ width: `${docPercent}%` }}
        />
      </div>

      {/* Interactive Document Rows */}
      <div className="space-y-2.5">
        {scheme.requiredDocuments.map((docItem) => {
          const checked = collectedDocumentIds.includes(docItem.id);
          const statusLabel =
            docItem.status === 'Confirmed in Official Guidelines'
              ? t.confirmedGuidelines
              : t.needsPortalCheck;

          return (
            <button
              key={docItem.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onToggleDocument(docItem.id)}
              className={`w-full text-left rounded-xl border transition-all flex items-start gap-3.5 sm:gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#493264] ${
                compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-4.5'
              } ${
                checked
                  ? 'bg-[#EEE8F6]/70 border-[#30204D]/25'
                  : 'bg-white border-[#30204D]/14 hover:bg-[#FBF9FC] hover:border-[#30204D]/30'
              }`}
            >
              {/* Large, high-contrast custom checkbox */}
              <span
                aria-hidden="true"
                className={`mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                  checked
                    ? 'bg-[#30204D] border-[#30204D] text-white'
                    : 'bg-white border-[#30204D]/45 text-transparent'
                }`}
              >
                <Check className="w-4 h-4 stroke-[3]" />
              </span>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3">
                  <span
                    className={`text-sm font-semibold leading-snug ${
                      checked ? 'text-[#30204D]/75' : 'text-[#30204D]'
                    }`}
                  >
                    {docItem.label}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                      checked ? 'text-emerald-800' : 'text-[#292238]/65'
                    }`}
                  >
                    {checked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.collectedBadge}</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        <span>{t.notCollectedBadge}</span>
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-[#292238]/80 leading-relaxed">
                  <strong className="font-semibold text-[#30204D]">{t.whyRequired}</strong>{' '}
                  {docItem.whyRequired}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] sm:text-xs">
                  {!compact && docItem.note && (
                    <span className="text-[#292238]/65">{docItem.note}</span>
                  )}
                  <span
                    className={`font-medium ${
                      docItem.status === 'Confirmed in Official Guidelines'
                        ? 'text-[#493264]'
                        : 'text-amber-800'
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#292238]/60">{t.manualHint}</p>
    </div>
  );
}
