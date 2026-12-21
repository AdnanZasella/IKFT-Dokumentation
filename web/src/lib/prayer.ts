import type { PrayerDay } from "../data";
import { nextDate, stockholmInstant, stockholmTime } from "./stockholm";

/** De fem bönerna i dagens ordning. Soluppgången (`shuruq`) visas i tabellerna men är inte en bön. */
export const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export type Prayer = (typeof PRAYERS)[number];

/** Kolumnerna i tabellerna: bönerna med soluppgången efter fajr. */
export const DAY_TIMES = ["fajr", "shuruq", "dhuhr", "asr", "maghrib", "isha"] as const;
export type DayTime = (typeof DAY_TIMES)[number];

export interface NextPrayer {
  prayer: Prayer;
  /** Dagen bönen hör till, `YYYY-MM-DD`. Morgondagen när dagens isha har passerat. */
  date: string;
  /** `HH:mm` i svensk tid. */
  time: string;
  /** Hela minuter kvar, avrundat uppåt, så att nedräkningen aldrig visar 0 före bönen. */
  minutesUntil: number;
}

/**
 * Nästa bön efter tidpunkten `now`, räknat i svensk tid. En bön vars minut redan har börjat räknas som passerad.
 * Efter dagens isha är det morgondagens fajr. `null` när dagen, eller morgondagen efter isha, saknar tider.
 */
export function nextPrayer(now: Date, days: readonly PrayerDay[]): NextPrayer | null {
  const today = stockholmTime(now).date;
  for (const date of [today, nextDate(today)]) {
    const day = days.find((candidate) => candidate.date === date);
    if (!day) {
      return null;
    }
    for (const prayer of PRAYERS) {
      const at = stockholmInstant(date, day[prayer]);
      if (at.getTime() > now.getTime()) {
        return { prayer, date, time: day[prayer], minutesUntil: Math.ceil((at.getTime() - now.getTime()) / 60_000) };
      }
    }
  }
  return null;
}
