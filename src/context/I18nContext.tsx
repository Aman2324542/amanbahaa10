'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { dict, type Locale } from '@/lib/i18n';

const I18nContext = createContext<{
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (k: string) => string;
}>({ locale: 'ar', setLocale: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('ar');

  useEffect(() => {
    const saved = localStorage.getItem('ab10_locale') as Locale | null;
    if (saved === 'ar' || saved === 'en') setLocale(saved);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('ab10_locale', locale);
  }, [locale]);

  const t = (key: string) => dict[locale][key] || key;

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
