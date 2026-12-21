import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import { directionOf, type Language, LANGUAGE_STORAGE_KEY, LanguageContext, LANGUAGES } from "./language";

function storedLanguage(): Language {
  try {
    const value = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return LANGUAGES.find((language) => language === value) ?? "sv";
  } catch {
    // Lagringen kan vara avstängd i webbläsaren. Då gäller svenska.
    return "sv";
  }
}

/**
 * Håller valt språk för appen. Valet sparas i webbläsaren och sätter `lang` och `dir` på `<html>`, så att hela sidan
 * vänds höger-till-vänster på arabiska och skärmläsare läser med rätt språk.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(storedLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = directionOf(language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Valet gäller ändå tills sidan laddas om.
    }
  }, []);

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
  return <LanguageContext value={value}>{children}</LanguageContext>;
}
