const DATE_FORMAT = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Ett datum ur API:et (`YYYY-MM-DD`, utan tid) som svensk text, till exempel "31 december 2026". Delarna läses ut
 * och formateras i UTC, så att webbläsarens tidszon inte kan flytta datumet en dag, vilket `new Date("2026-12-31")`
 * kan göra.
 */
export function formatDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const [, year, month, day] = match;
  return DATE_FORMAT.format(Date.UTC(Number(year), Number(month) - 1, Number(day)));
}
