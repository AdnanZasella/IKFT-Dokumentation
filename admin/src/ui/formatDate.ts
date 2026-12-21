const OPTIONS: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };

// Arabiska månadsnamn men västerländska siffror (`nu-latn`), som i designförslaget.
const DATE_FORMATS = {
  sv: new Intl.DateTimeFormat("sv-SE", OPTIONS),
  ar: new Intl.DateTimeFormat("ar-u-nu-latn", OPTIONS),
} as const;

/**
 * Ett datum ur API:et (`YYYY-MM-DD`, utan tid) som text, till exempel "31 december 2026" eller "31 ديسمبر 2026".
 * Delarna läses ut och formateras i UTC, så att webbläsarens tidszon inte kan flytta datumet en dag, vilket
 * `new Date("2026-12-31")` kan göra. Ett värde som inte är ett datum som finns (till exempel 30 februari) visas som
 * det är.
 */
export function formatDate(isoDate: string, language: keyof typeof DATE_FORMATS = "sv"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  // Date.UTC räknar om dagar och månader utanför intervallet (30 februari blir 2 mars), så delarna jämförs.
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return isoDate;
  }
  return DATE_FORMATS[language].format(date);
}
