import { describe, expect, it } from "vitest";

import { nextDate, toMinutes } from "../lib/stockholm";
import { getAllPrayerDays, getPrayerMonth, getPrayerMonths, type PrayerDay } from "./index";

// Samma kontroller som importen av moskéns fil ska göra (docs/02-hemsida.md, Bönetider: import och visning).
describe("exempelbönetiderna", () => {
  const days = getAllPrayerDays();

  it("har varje dag från 1 december 2026 till 31 december 2027 exakt en gång, i ordning", () => {
    expect(days[0]?.date).toBe("2026-12-01");
    expect(days.at(-1)?.date).toBe("2027-12-31");
    days.slice(1).forEach((day, index) => {
      expect(day.date, `dagen efter ${days[index]?.date}`).toBe(nextDate(days[index]?.date ?? ""));
    });
  });

  it("har giltiga tider i ordningen fajr, soluppgång, dhuhr, asr, maghrib, isha", () => {
    const order: (keyof Omit<PrayerDay, "date">)[] = ["fajr", "shuruq", "dhuhr", "asr", "maghrib", "isha"];
    for (const day of days) {
      const times = order.map((name) => day[name]);
      for (const time of times) {
        expect(time, day.date).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      }
      const minutes = times.map(toMinutes);
      expect(minutes, day.date).toEqual([...minutes].sort((a, b) => a - b));
      expect(new Set(minutes).size, day.date).toBe(minutes.length);
    }
  });

  // Sommartiden flyttar alla tider en timme. Utan den skulle dhuhr ligga kvar kring 12 hela sommaren.
  it("följer sommartiden", () => {
    const dhuhr = (date: string) => toMinutes(days.find((day) => day.date === date)?.dhuhr ?? "");
    expect(dhuhr("2027-03-28") - dhuhr("2027-03-27")).toBeGreaterThan(50);
    expect(dhuhr("2027-10-30") - dhuhr("2027-10-31")).toBeGreaterThan(50);
  });
});

describe("getPrayerMonths och getPrayerMonth", () => {
  it("ger 13 månader och varje månads dagar", () => {
    expect(getPrayerMonths()).toHaveLength(13);
    expect(getPrayerMonths()[0]).toBe("2026-12");
    expect(getPrayerMonth("2027-02")).toHaveLength(28);
    expect(getPrayerMonth("2026-11")).toEqual([]);
  });
});
