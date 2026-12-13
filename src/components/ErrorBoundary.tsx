import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { getUiText } from '../i18n/translations';
import type { LanguageCode } from '../types/scheme';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; language?: LanguageCode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; language?: LanguageCode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      const storedLang =
        typeof window !== 'undefined'
          ? (localStorage.getItem('schemesaathi_lang') as LanguageCode | null)
          : null;
      const lang: LanguageCode =
        this.props.language ??
        (storedLang === 'hi' || storedLang === 'te' ? storedLang : 'en');
      const t = getUiText(lang).errorBoundary;

      return (
        <div className="min-h-screen bg-[#FBF9FC] text-[#292238] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#30204D]/12 p-8 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-[#EEE8F6] text-[#30204D] flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-[#30204D] mb-2">{t.title}</h1>
            <p className="text-sm text-[#292238]/75 mb-6 leading-relaxed">{t.body}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30204D] text-white text-sm font-medium hover:bg-[#493264] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              {t.reloadBtn}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
