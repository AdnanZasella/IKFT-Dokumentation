/**
 * Hemsidans datalager. Tills det publika API:et finns (Fas 4) läser det påhittad exempeldata ur `example/`. Sidorna
 * hämtar bara data härifrån, så att filerna senare kan bytas mot anrop till `/api/v1/public/*` (docs/08-frontend.md).
 */
import prayerTimes from "./example/prayer-times.json";

/** En dags bönetider i svensk lokal tid, `HH:mm`. `shuruq` är soluppgången, som visas men inte är en bön. */
export interface PrayerDay {
  /** `YYYY-MM-DD` */
  date: string;
  fajr: string;
  shuruq: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

/** Alla dagar som har tider, i datumordning. */
export function getAllPrayerDays(): readonly PrayerDay[] {
  return prayerTimes.days;
}

/** Månaderna som har tider, i ordning: `["2026-12", "2027-01", ...]`. */
export function getPrayerMonths(): string[] {
  return [...new Set(prayerTimes.days.map((day) => day.date.slice(0, 7)))];
}

/** Dagarna i en månad (`YYYY-MM`), i datumordning. Tom om månaden saknar tider. */
export function getPrayerMonth(month: string): PrayerDay[] {
  return prayerTimes.days.filter((day) => day.date.startsWith(`${month}-`));
}
