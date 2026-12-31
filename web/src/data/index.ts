/**
 * Hemsidans datalager. Tills det publika API:et finns (Fas 4) läser det påhittad exempeldata ur `example/`. Sidorna
 * hämtar bara data härifrån, så att filerna senare kan bytas mot anrop till `/api/v1/public/*` (docs/08-frontend.md).
 */
import type { Article } from "./article";
import activities from "./example/activities.json";
import { ARTICLES } from "./example/articles";
import prayerTimes from "./example/prayer-times.json";

export type { Article, ArticleBlock, ArticleMotif } from "./article";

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

/** Målgrupperna. Texterna ("Barn 7–12" och så vidare) finns i översättningsfilerna under `audience.*`. */
export const AUDIENCES = ["children", "youth", "adults", "women", "all"] as const;
export type Audience = (typeof AUDIENCES)[number];

/** Text på hemsidans båda språk. Verksamheter har namn och plats på svenska och arabiska (docs/02-hemsida.md). */
export interface Translated {
  sv: string;
  ar: string;
}

/** En återkommande verksamhet i veckoschemat. Bara de publika fälten (docs/02-hemsida.md, Vad som aldrig visas). */
export interface Activity {
  id: string;
  /** 1 = måndag … 7 = söndag. */
  weekday: number;
  /** `HH:mm` i svensk tid. */
  start: string;
  /** `HH:mm`, eller `null` när verksamheten inte har någon fast sluttid (till exempel fredagsbönen). */
  end: string | null;
  audience: Audience;
  name: Translated;
  place: Translated;
}

function isAudience(value: string): value is Audience {
  return (AUDIENCES as readonly string[]).includes(value);
}

/** Artiklarna, de senaste först. */
export function getArticles(): Article[] {
  return [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
}

/** Veckans verksamheter, i filens ordning. Kastar om en målgrupp är okänd, så att bygget stoppar. */
export function getActivities(): Activity[] {
  return activities.activities.map(({ audience, ...activity }) => {
    if (!isAudience(audience)) {
      throw new Error(`Okänd målgrupp för ${activity.id}: ${audience}`);
    }
    return { ...activity, audience };
  });
}
