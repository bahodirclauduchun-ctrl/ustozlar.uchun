import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../services/storage';
import uz from './uz';
import en from './en';

/**
 * Lightweight i18n. Keys are the English source strings, so untranslated text
 * falls back to readable English. Values may be strings with {placeholders}
 * or functions (vars) => string for plurals.
 */

export const LANGUAGES = [
  { code: 'uz', label: 'O‘zbekcha', short: 'UZ', locale: 'uz-Latn-UZ' },
  { code: 'en', label: 'English', short: 'EN', locale: 'en-US' },
];

const DICTS = { uz, en };

let currentLocale = 'uz-Latn-UZ';
/** Used by date/number helpers outside React. */
export const getLocale = () => currentLocale;

export const translate = (lang, key, vars = {}) => {
  if (key === undefined || key === null) return '';
  let value = DICTS[lang]?.[key];
  if (value === undefined) value = en[key];
  if (value === undefined) value = key;
  if (typeof value === 'function') value = value(vars);
  return String(value).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = storage.get('lang');
    return DICTS[saved] ? saved : 'uz';
  });

  const meta = LANGUAGES.find((l) => l.code === lang);
  currentLocale = meta.locale;

  useEffect(() => {
    storage.set('lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);
  const value = useMemo(() => ({ lang, setLang, t, locale: meta.locale }), [lang, t, meta.locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
export const useT = () => useContext(I18nContext).t;
