import { createContext, useCallback, useContext } from "react";

import type { Failure } from "../api/errors";
import { waitAmount } from "../api/errors";
import { formatDate, formatDateTime } from "../ui/formatDate";
import { ar } from "./ar";
import { type MessageKey, sv } from "./sv";

export type Language = "sv" | "ar";

export const LANGUAGES: readonly Language[] = ["sv", "ar"];

/** Nyckeln i webbläsarens `localStorage` där valt språk sparas. Inget annat sparas där. */
export const LANGUAGE_STORAGE_KEY = "ikft.sprak";

const MESSAGES: Record<Language, Record<MessageKey, string>> = { sv, ar };

/** Skrivriktningen för språket: arabiska skrivs från höger till vänster. */
export function directionOf(language: Language): "ltr" | "rtl" {
  return language === "ar" ? "rtl" : "ltr";
}

/** Texten för nyckeln på språket, med `{namn}` ersatt av värdet i `params`. */
export function translate(language: Language, key: MessageKey, params: Record<string, string> = {}): string {
  return MESSAGES[language][key].replace(/\{(\w+)\}/g, (match, name: string) => params[name] ?? match);
}

export interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

/** Valt språk. Utan `LanguageProvider` gäller svenska, så att komponenter går att testa var för sig. */
export const LanguageContext = createContext<LanguageState>({ language: "sv", setLanguage: () => undefined });

export function useLanguage(): LanguageState {
  return useContext(LanguageContext);
}

/** Funktionen som ger en text på valt språk: `t("nav.overview")`. */
export function useT(): (key: MessageKey, params?: Record<string, string>) => string {
  const { language } = useLanguage();
  return useCallback((key, params) => translate(language, key, params), [language]);
}

/** Datum ur API:et (`YYYY-MM-DD`) på valt språk, till exempel "31 december 2026" eller "31 ديسمبر 2026". */
export function useFormatDate(): (isoDate: string) => string {
  const { language } = useLanguage();
  return useCallback((isoDate) => formatDate(isoDate, language), [language]);
}

/** En tidpunkt ur API:et i svensk tid, på valt språk. */
export function useFormatDateTime(): (isoDateTime: string) => string {
  const { language } = useLanguage();
  return useCallback((isoDateTime) => formatDateTime(isoDateTime, language), [language]);
}

/** En väntetid som "om 15 minuter" eller "خلال 15 دقيقة". Språkets egna böjningar kommer från webbläsaren. */
export function formatWaitRelative(seconds: number, language: Language): string {
  const { value, unit } = waitAmount(seconds);
  return new Intl.RelativeTimeFormat(language === "ar" ? "ar-u-nu-latn" : "sv", { numeric: "always" }).format(
    value,
    unit,
  );
}

/**
 * Texten för ett misslyckat anrop på valt språk. Nätverksfel, serverfel och för många försök har egna texter på båda
 * språken. För övriga fel finns bara backendens `detail`, som är på svenska: den visas på svenska, och på arabiska
 * om det inte finns någon egen text för felet.
 */
export function failureText(failure: Failure, language: Language): string {
  const { reason } = failure;
  switch (reason.kind) {
    case "network":
      return translate(language, "error.network");
    case "server":
      return translate(language, "error.server");
    case "rateLimited":
      return reason.waitSeconds === undefined
        ? translate(language, "error.rateLimited")
        : translate(language, "error.rateLimitedWait", { wait: formatWaitRelative(reason.waitSeconds, language) });
    case "unauthorized":
      return language === "sv" ? failure.message : translate(language, "error.unauthorized");
    case "request":
      return language === "sv" || reason.hasDetail ? failure.message : translate(language, "error.fallback");
  }
}

export function useFailureText(): (failure: Failure) => string {
  const { language } = useLanguage();
  return useCallback((failure) => failureText(failure, language), [language]);
}
