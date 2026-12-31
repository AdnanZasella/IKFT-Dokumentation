import { intlLocale, type Language } from "../i18n";

/**
 * Datum utan klockslag (`YYYY-MM-DD`) på valt språk. Datumen tolkas och formateras i UTC, så att de aldrig flyttas en
 * dag av datorns tidszon. Arabiska får arabiska månadsnamn men västerländska siffror (`intlLocale`).
 */
function utcDate(date: string): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase("sv-SE") + text.slice(1);
}

/** `"2026-12"` ger "December 2026" eller "ديسمبر 2026". */
export function formatMonthYear(month: string, language: Language): string {
  const text = new Intl.DateTimeFormat(intlLocale(language), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcDate(`${month}-01`));
  return capitalize(text);
}

/** `"2026-12"` ger "December" eller "ديسمبر". */
export function formatMonth(month: string, language: Language): string {
  const text = new Intl.DateTimeFormat(intlLocale(language), { month: "long", timeZone: "UTC" }).format(
    utcDate(`${month}-01`),
  );
  return capitalize(text);
}

/** Kort veckodag: "Mån" på svenska. Arabiskan har inga förkortade veckodagar, så där blir det hela namnet. */
export function formatWeekdayShort(date: string, language: Language): string {
  const text = new Intl.DateTimeFormat(intlLocale(language), { weekday: "short", timeZone: "UTC" }).format(
    utcDate(date),
  );
  return capitalize(text.replace(/\.$/, ""));
}

/** Veckodag, dag och månad: "Måndag 21 december" eller "الاثنين، 21 ديسمبر". */
export function formatDayMonth(date: string, language: Language): string {
  const text = new Intl.DateTimeFormat(intlLocale(language), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(utcDate(date));
  return capitalize(text);
}

/** Dag, månad och år, för artiklar: "14 december 2026" eller "14 ديسمبر 2026". */
export function formatFullDate(date: string, language: Language): string {
  return new Intl.DateTimeFormat(intlLocale(language), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcDate(date));
}

/** Veckodagens namn för 1 (måndag) till 7 (söndag), som i verksamhetens schema: "Måndag" eller "الاثنين". */
export function formatWeekday(weekday: number, language: Language): string {
  // 2026-12-21 är en måndag.
  const text = new Intl.DateTimeFormat(intlLocale(language), { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2026, 11, 20 + weekday)),
  );
  return capitalize(text);
}

/** Fredag: fredagsbönen. Fredagar markeras i månadstabellen. */
export function isFriday(date: string): boolean {
  return utcDate(date).getUTCDay() === 5;
}

/** Dagen i månaden som tal: `"2026-12-04"` ger 4. */
export function dayOfMonth(date: string): number {
  return utcDate(date).getUTCDate();
}
