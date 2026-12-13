import { useState } from 'react';
import { Compass, Globe, LogOut, Menu, User, X } from 'lucide-react';
import { getUiText, LANGUAGE_OPTIONS } from '../i18n/translations';
import type { LanguageCode, NavSection } from '../types/scheme';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  savedCount: number;
  isSignedIn: boolean;
  displayName: string;
  onLogout: () => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

export function Navbar({
  activeSection,
  onNavigate,
  savedCount,
  isSignedIn,
  displayName,
  onLogout,
  language,
  onLanguageChange,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = getUiText(language).nav;

  const protectedNavItems: { id: NavSection; label: string }[] = [
    { id: 'home', label: t.home },
    { id: 'discover', label: t.discover },
    { id: 'eligibility', label: t.eligibility },
    { id: 'journey', label: t.journey },
    { id: 'assistant', label: t.assistant },
  ];

  const handleNav = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9FC]/95 backdrop-blur-sm border-b border-[#30204D]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav(isSignedIn ? 'home' : 'login')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#493264] rounded-lg py-1 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#30204D] text-[#F4B99D] flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#30204D] whitespace-nowrap">
            SchemeSaathi
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 text-sm font-medium"
        >
          {isSignedIn ? (
            protectedNavItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#493264] rounded cursor-pointer ${
                    isActive
                      ? 'text-[#30204D] font-semibold'
                      : 'text-[#292238]/70 hover:text-[#30204D]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'journey' && savedCount > 0 && (
                    <span className="ml-1.5 text-xs text-[#493264] tabular-nums">
                      ({savedCount})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#30204D] rounded-full"
                    />
                  )}
                </button>
              );
            })
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('discover')}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeSection === 'discover'
                    ? 'text-[#30204D] font-semibold'
                    : 'text-[#292238]/70 hover:text-[#30204D]'
                }`}
              >
                {t.discover}
              </button>
              <button
                type="button"
                onClick={() => handleNav('login')}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeSection === 'login'
                    ? 'text-[#30204D] font-semibold'
                    : 'text-[#292238]/70 hover:text-[#30204D]'
                }`}
              >
                {t.login}
              </button>
              <button
                type="button"
                onClick={() => handleNav('register')}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeSection === 'register'
                    ? 'text-[#30204D] font-semibold'
                    : 'text-[#292238]/70 hover:text-[#30204D]'
                }`}
              >
                {t.register}
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Global Language Switcher + Profile/Auth + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.languageLabel}
            className="hidden sm:inline-flex items-center gap-0.5 p-1 bg-[#EEE8F6] rounded-xl"
          >
            <Globe className="w-3.5 h-3.5 text-[#30204D] ml-1.5 mr-0.5 shrink-0" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                aria-pressed={language === opt.code}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  language === opt.code
                    ? 'bg-white text-[#30204D] shadow-sm'
                    : 'text-[#292238]/75 hover:text-[#30204D]'
                }`}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>

          {isSignedIn ? (
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === 'profile'
                  ? 'bg-[#30204D] text-white'
                  : 'bg-[#EEE8F6] text-[#30204D] hover:bg-[#30204D] hover:text-white'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="max-w-[110px] truncate">{displayName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#30204D] text-white hover:bg-[#493264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.signIn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#30204D]/15 bg-white text-[#30204D] hover:bg-[#EEE8F6] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#30204D]/10 bg-white px-4 py-3 space-y-2">
          {/* Mobile Language Selector */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#30204D]/10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#493264]">
              <Globe className="w-3.5 h-3.5" />
              <span>{t.languageLabel}</span>
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-[#EEE8F6] rounded-xl">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    language === opt.code
                      ? 'bg-white text-[#30204D] shadow-sm'
                      : 'text-[#292238]/75'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {isSignedIn ? (
            <>
              {[...protectedNavItems, { id: 'profile' as NavSection, label: t.profile }].map(
                (item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-left transition-colors ${
                        isActive
                          ? 'bg-[#30204D] text-white'
                          : 'text-[#292238] hover:bg-[#EEE8F6]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.id === 'journey' && savedCount > 0 && (
                        <span className="text-xs tabular-nums opacity-85">
                          {savedCount} {t.savedCountSuffix}
                        </span>
                      )}
                    </button>
                  );
                }
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-700 hover:bg-rose-50 text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logout}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-left hover:bg-[#EEE8F6]"
              >
                {t.login}
              </button>
              <button
                type="button"
                onClick={() => handleNav('register')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-left hover:bg-[#EEE8F6]"
              >
                {t.register}
              </button>
              <button
                type="button"
                onClick={() => handleNav('discover')}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-left hover:bg-[#EEE8F6]"
              >
                {t.discover}
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
