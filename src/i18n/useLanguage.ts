import { useCallback } from 'react';
import type { Language } from '../types';
import { getTranslation, type TranslationKey } from './translations';

export function useLanguage(language: Language, onChange: (lang: Language) => void) {
  const t = useCallback((key: TranslationKey) => getTranslation(language, key), [language]);
  const toggleLanguage = useCallback(() => {
    onChange(language === 'en' ? 'hi' : 'en');
  }, [language, onChange]);

  return { language, t, toggleLanguage };
}
