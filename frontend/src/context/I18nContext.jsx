import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "../i18n/translations";

const I18nContext = createContext(null);
const LANG_KEY = "smilenetwork_v1_lang";

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return ["uz", "ru", "en"].includes(saved) ? saved : "uz";
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  const t = translations[lang] || translations.uz;

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
