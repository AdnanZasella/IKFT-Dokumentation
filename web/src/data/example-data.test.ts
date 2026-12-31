import { describe, expect, it } from "vitest";

import { nextDate, toMinutes } from "../lib/stockholm";
import {
  getActivities,
  getAllPrayerDays,
  getArticles,
  getPrayerMonth,
  getPrayerMonths,
  type PrayerDay,
} from "./index";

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

describe("exempelverksamheten", () => {
  const activities = getActivities();

  it("har unika id, veckodag 1–7 och giltiga tider där slutet kommer efter starten", () => {
    expect(new Set(activities.map(({ id }) => id)).size).toBe(activities.length);
    for (const { id, weekday, start, end } of activities) {
      expect(weekday, id).toBeGreaterThanOrEqual(1);
      expect(weekday, id).toBeLessThanOrEqual(7);
      expect(start, id).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      if (end !== null) {
        expect(toMinutes(end), id).toBeGreaterThan(toMinutes(start));
      }
    }
  });

  it("har namn och plats på båda språken", () => {
    for (const { id, name, place } of activities) {
      for (const text of [name.sv, name.ar, place.sv, place.ar]) {
        expect(text.trim(), id).not.toBe("");
      }
    }
  });
});

describe("exempelartiklarna", () => {
  const articles = getArticles();

  it("kommer med de senaste först", () => {
    const dates = articles.map(({ date }) => date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("har unika id som går att använda i en adress, och text", () => {
    expect(new Set(articles.map(({ id }) => id)).size).toBe(articles.length);
    for (const { id, title, lead, author } of articles) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
      for (const text of [title, lead, author]) {
        expect(text.trim(), id).not.toBe("");
      }
    }
  });

  it("är riktiga artiklar, med mellanrubriker, bild och citat", () => {
    for (const { id, body } of articles) {
      const types = body.map(({ type }) => type);
      expect(types.filter((type) => type === "heading").length, id).toBeGreaterThanOrEqual(2);
      expect(types, id).toEqual(expect.arrayContaining(["text", "image", "quote", "list"]));
    }
  });

  it("finns på båda språken, så att märkningen av språket syns i prototypen", () => {
    expect(new Set(articles.map(({ language }) => language))).toEqual(new Set(["sv", "ar"]));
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
