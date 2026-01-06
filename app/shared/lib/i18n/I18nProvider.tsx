import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type LanguageCode = 'ko' | 'en';

type I18nContextValue = {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  tx: (koText: string, enText: string) => string;
};

const I18N_STORAGE_KEY = 'lang';

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [lang, setLangState] = useState<LanguageCode>('ko');

  useEffect(() => {
    const stored = (localStorage.getItem(I18N_STORAGE_KEY) as LanguageCode) || null;
    if (stored === 'ko' || stored === 'en') {
      setLangState(stored);
    }
  }, []);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    localStorage.setItem(I18N_STORAGE_KEY, next);
    try {
      const html = document.documentElement;
      html.setAttribute('lang', next === 'en' ? 'en' : 'ko');
    } catch {}
  }, []);

  const tx = useCallback(
    (koText: string, enText: string) => {
      if (lang === 'en') return enText;
      return koText;
    },
    [lang]
  );

  const value = useMemo<I18nContextValue>(() => ({ lang, setLang, tx }), [lang, setLang, tx]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18nContext = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18nContext must be used within I18nProvider');
  return ctx;
};










