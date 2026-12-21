import type { Activity } from "../data";

/** Veckans verksamheter i schemats ordning: måndag först, och inom dagen efter starttid. */
export function sortByWeek(activities: readonly Activity[]): Activity[] {
  return [...activities].sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
}

/** Tiden som "16:00–17:30", eller bara "12:15" när verksamheten saknar sluttid. */
export function formatTimeRange(activity: Pick<Activity, "start" | "end">): string {
  return activity.end === null ? activity.start : `${activity.start}–${activity.end}`;
}
