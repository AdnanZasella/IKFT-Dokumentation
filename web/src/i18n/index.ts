import { ar } from "./ar";
import { type MessageKey, sv } from "./sv";

export type { MessageKey };

export type Language = "sv" | "ar";

/** Språken i den ordning sidorna byggs. Svenska är standard: `/` skickar vidare till `/sv/`. */
export const LANGUAGES = ["sv", "ar"] as const satisfies readonly Language[];

const MESSAGES: Record<Language, Record<MessageKey, string>> = { sv, ar };

export function isLanguage(value: unknown): value is Language {
  return value === "sv" || value === "ar";
}

/** För `getStaticPaths` i sidorna under `src/pages/[lang]/`: en sida per språk. */
export function languagePaths(): { params: { lang: Language } }[] {
  return LANGUAGES.map((lang) => ({ params: { lang } }));
}

/** Språket ur sidans adress. Kastar om det inte är ett av hemsidans språk, så att bygget stoppar. */
export function languageFrom(param: string | undefined): Language {
  if (!isLanguage(param)) {
    throw new Error(`Okänt språk i adressen: ${String(param)}`);
  }
  return param;
}

/** Skrivriktningen för språket: arabiska skrivs från höger till vänster. */
export function directionOf(language: Language): "ltr" | "rtl" {
  return language === "ar" ? "rtl" : "ltr";
}

export function otherLanguage(language: Language): Language {
  return language === "sv" ? "ar" : "sv";
}

/** Språkkoden för `Intl`. Arabiska med västerländska siffror, som tiderna i tabellerna och i admin-appen. */
export function intlLocale(language: Language): string {
  return language === "ar" ? "ar-u-nu-latn" : "sv-SE";
}

/** Texten för nyckeln på språket, med `{namn}` ersatt av värdet i `params`. En saknad platshållare lämnas synlig. */
export function t(language: Language, key: MessageKey, params: Record<string, string> = {}): string {
  return MESSAGES[language][key].replace(/\{(\w+)\}/g, (match, name: string) => params[name] ?? match);
}

/** Adressen till en sida på språket: `localizedPath("ar", "/bonetider/")` ger `/ar/bonetider/`. */
export function localizedPath(language: Language, path = "/"): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return trimmed === "" ? `/${language}/` : `/${language}/${trimmed}/`;
}

/**
 * Samma sida på ett annat språk, för språkväljaren: `/sv/bonetider/2026-12/` blir `/ar/bonetider/2026-12/`. En adress
 * utan språk leder till startsidan på språket.
 */
export function switchLanguagePath(pathname: string, to: Language): string {
  const [first, ...rest] = pathname.split("/").filter((segment) => segment !== "");
  return isLanguage(first) ? localizedPath(to, rest.join("/")) : localizedPath(to);
}
