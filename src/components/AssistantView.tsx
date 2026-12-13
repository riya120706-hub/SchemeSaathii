import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ClipboardCheck,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { SCHEMES_DATABASE } from '../data/schemes';
import { getLocalizedScheme } from '../i18n/schemeContent';
import {
  getUiText,
  GOV_LEVEL_LABELS,
  translateCategory,
} from '../i18n/translations';
import type {
  AssistantMessage,
  CitizenProfile,
  LanguageCode,
} from '../types/scheme';

interface AssistantViewProps {
  language: LanguageCode;
  selectedSchemeId: string;
  onSelectSchemeId: (id: string) => void;
  activeSearchQuery: string;
  onOpenSchemeDetail: (schemeId: string) => void;
  onCheckEligibility: (schemeId: string) => void;
  citizenProfile: CitizenProfile;
}

const STARTER_PROMPTS: Record<LanguageCode, string[]> = {
  en: [
    'Which schemes can help me build a house in Telangana?',
    'Are there government benefits for farmers?',
    'What documents are required for a scholarship?',
    'I need financial help for medical treatment.',
    'What support is available for unemployed people?',
    'Can you explain this scheme in Telugu?',
  ],
  hi: [
    'तेलंगाना में घर बनाने के लिए कौन-सी योजनाएं मदद कर सकती हैं?',
    'क्या किसानों के लिए सरकारी लाभ उपलब्ध हैं?',
    'छात्रवृत्ति के लिए कौन-से दस्तावेज़ आवश्यक हैं?',
    'इलाज के खर्च के लिए किस योजना से मदद मिल सकती है?',
    'बेरोजगार लोगों के लिए क्या सहायता उपलब्ध है?',
  ],
  te: [
    'తెలంగాణలో ఇల్లు కట్టుకోవడానికి ఏ పథకాలు సహాయం చేస్తాయి?',
    'రైతుల కోసం ప్రభుత్వ ప్రయోజనాలు ఏవి ఉన్నాయి?',
    'స్కాలర్‌షిప్ కోసం ఏ పత్రాలు అవసరం?',
    'వైద్య చికిత్సకు ఆర్థిక సహాయం ఎలా పొందవచ్చు?',
    'నిరుద్యోగులకు ఎలాంటి ప్రభుత్వ సహాయం అందుబాటులో ఉంది?',
  ],
};

export function AssistantView({
  language,
  selectedSchemeId,
  onSelectSchemeId,
  activeSearchQuery,
  onOpenSchemeDetail,
  onCheckEligibility,
  citizenProfile,
}: AssistantViewProps) {
  const t = getUiText(language).assistant;

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      language,
      content: t.welcomeMessage,
      officialLinks: [],
      matchedSchemeIds: [],
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' ? { ...m, language, content: t.welcomeMessage } : m
      )
    );
  }, [language, t.welcomeMessage]);

  const sendMessage = async (rawMessage: string) => {
    const trimmed = rawMessage.trim();
    if (!trimmed || isLoading) return;

    if (trimmed.length > 1200) {
      setErrorBanner(t.errTooLong);
      return;
    }

    setErrorBanner('');
    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      language,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText('');
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          language,
          selectedSchemeId,
          activeSearchQuery,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          citizenContext: {
            state: citizenProfile.state,
            ageGroup: citizenProfile.ageGroup,
            beneficiaryGroup: citizenProfile.beneficiaryGroup,
            annualIncomeRange: citizenProfile.annualIncomeRange,
            occupation: citizenProfile.occupation,
            educationLevel: citizenProfile.educationLevel,
            housingStatus: citizenProfile.housingStatus,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t.errServer);
      }

      const assistantMsg: AssistantMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        language,
        officialLinks: Array.isArray(data.officialLinks) ? data.officialLinks : [],
        matchedSchemeIds: Array.isArray(data.matchedSchemeIds)
          ? data.matchedSchemeIds
          : [],
        usedFallback: Boolean(data.usedFallback),
        fallbackNotice: data.fallbackNotice,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorBanner(t.errTimeout);
      } else {
        setErrorBanner(err instanceof Error ? err.message : t.errServer);
      }
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) {
      setErrorBanner(t.errEmpty);
      return;
    }
    sendMessage(inputText);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#30204D] tracking-tight">
          {t.title}
        </h1>
        <p className="text-sm sm:text-base text-[#292238]/75 mt-1">{t.subtitle}</p>
      </div>

      {/* Scheme Focus & Safety */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#30204D]/12 p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="assistant-scheme-context"
              className="block text-xs font-semibold text-[#493264]"
            >
              {t.schemeContextLabel}
            </label>
            {selectedSchemeId !== 'auto' && (
              <button
                type="button"
                onClick={() => onSelectSchemeId('auto')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#30204D] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.resetAutoBtn}</span>
              </button>
            )}
          </div>
          <select
            id="assistant-scheme-context"
            value={selectedSchemeId}
            onChange={(e) => onSelectSchemeId(e.target.value)}
            className="w-full text-sm font-bold text-[#30204D] bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="auto">{t.autoDetectOption(SCHEMES_DATABASE.length)}</option>
            {SCHEMES_DATABASE.map((s) => (
              <option key={s.id} value={s.id}>
                {s.officialName} ({translateCategory(s.category, language)})
              </option>
            ))}
          </select>
        </div>

        <div className="bg-[#EEE8F6]/70 rounded-2xl border border-[#30204D]/10 p-4 flex items-start gap-2.5 text-xs text-[#30204D]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>{t.privacyPrefix}</strong> {t.privacyBody}
          </span>
        </div>
      </div>

      {/* Multi-category Starter Questions */}
      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS[language].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            disabled={isLoading}
            className="text-left text-xs bg-white border border-[#30204D]/15 text-[#30204D] hover:bg-[#EEE8F6] px-3.5 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation */}
      <div className="bg-white rounded-2xl border border-[#30204D]/12 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 sm:p-6 space-y-5 max-h-[500px] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed space-y-3 ${
                  msg.role === 'user'
                    ? 'bg-[#30204D] text-white'
                    : 'bg-[#FBF9FC] border border-[#30204D]/12 text-[#292238]'
                }`}
              >
                {msg.usedFallback && msg.fallbackNotice && (
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{msg.fallbackNotice}</span>
                  </div>
                )}

                <div className="whitespace-pre-line">{msg.content}</div>

                {/* Relevant Scheme Cards */}
                {msg.matchedSchemeIds && msg.matchedSchemeIds.length > 0 && (
                  <div className="pt-2 border-t border-[#30204D]/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {msg.matchedSchemeIds.map((id) => {
                      const raw = SCHEMES_DATABASE.find((s) => s.id === id);
                      if (!raw) return null;
                      const scheme = getLocalizedScheme(raw, language);
                      return (
                        <div
                          key={id}
                          className="rounded-xl bg-white border border-[#30204D]/12 p-3 flex flex-col justify-between gap-2.5"
                        >
                          <div>
                            <p className="text-[11px] font-medium text-[#493264]">
                              {translateCategory(scheme.category, language)} ·{' '}
                              {GOV_LEVEL_LABELS[language][scheme.governmentLevel]}
                            </p>
                            <p className="font-display text-xs sm:text-sm font-bold text-[#30204D] mt-0.5">
                              {scheme.officialName}
                            </p>
                            <p className="text-xs text-[#292238]/75 mt-1 line-clamp-2">
                              {scheme.shortDescription}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenSchemeDetail(id)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#30204D] text-white text-xs font-semibold hover:bg-[#493264] transition-colors cursor-pointer"
                            >
                              {t.openDetailsPrefix}
                            </button>
                            <button
                              type="button"
                              onClick={() => onCheckEligibility(id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEE8F6] text-[#30204D] text-xs font-semibold hover:bg-[#F4B99D]/45 transition-colors cursor-pointer"
                            >
                              <ClipboardCheck className="w-3 h-3" />
                              <span>{t.checkEligibilityBtn}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {msg.officialLinks && msg.officialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {msg.officialLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30204D] underline decoration-[#F4B99D] decoration-2 underline-offset-4 hover:text-[#493264]"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FBF9FC] border border-[#30204D]/12 px-4 py-3 text-sm text-[#493264]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.retrieving}</span>
              </div>
            </div>
          )}
        </div>

        {errorBanner && (
          <div
            role="alert"
            className="mx-5 mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-800"
          >
            {errorBanner}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-[#30204D]/10 p-3 sm:p-4 bg-[#FBF9FC] flex items-center gap-3"
        >
          <label htmlFor="assistant-input" className="sr-only">
            {t.inputLabel}
          </label>
          <input
            id="assistant-input"
            type="text"
            maxLength={1200}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (errorBanner) setErrorBanner('');
            }}
            placeholder={t.inputPlaceholder}
            className="flex-1 bg-white rounded-xl border border-[#30204D]/20 px-4 py-2.5 text-sm text-[#292238] placeholder:text-[#292238]/45 focus:outline-none focus:ring-2 focus:ring-[#493264]"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-semibold hover:bg-[#493264] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <span>{t.sendBtn}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
