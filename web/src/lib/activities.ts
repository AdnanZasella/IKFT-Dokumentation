import type { Activity } from "../data";

/** Veckans verksamheter i schemats ordning: måndag först, och inom dagen efter starttid. */
export function sortByWeek(activities: readonly Activity[]): Activity[] {
  return [...activities].sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
}

export interface ScheduleDay {
  /** 1 = måndag … 7 = söndag. */
  weekday: number;
  activities: Activity[];
}

/** Veckoschemat: alla sju dagar med måndag först, även dagar utan verksamhet. */
export function groupByWeekday(activities: readonly Activity[]): ScheduleDay[] {
  const sorted = sortByWeek(activities);
  return [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
    weekday,
    activities: sorted.filter((activity) => activity.weekday === weekday),
  }));
}

/**
 * Om en verksamhet ska visas när besökaren har valt en målgrupp. Verksamhet för alla (till exempel fredagsbönen) visas
 * i varje filter, eftersom den även gäller den valda gruppen. Tar vanliga strängar, eftersom skriptet i webbläsaren
 * läser målgrupperna ur sidans `data-`attribut.
 */
export function matchesAudience(audience: string, filter: string): boolean {
  return filter === "all" || audience === "all" || audience === filter;
}

/** Tiden som "16:00–17:30", eller bara "12:15" när verksamheten saknar sluttid. */
export function formatTimeRange(activity: Pick<Activity, "start" | "end">): string {
  return activity.end === null ? activity.start : `${activity.start}–${activity.end}`;
}
