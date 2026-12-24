import { describe, expect, it } from "vitest";

import type { Activity } from "../data";
import { formatTimeRange, groupByWeekday, matchesAudience, sortByWeek } from "./activities";

const activity = (id: string, weekday: number, start: string): Activity => ({
  id,
  weekday,
  start,
  end: null,
  audience: "all",
  name: { sv: id, ar: id },
  place: { sv: "Salen", ar: "القاعة" },
});

describe("sortByWeek", () => {
  it("sorterar måndag först och inom dagen efter starttid, utan att ändra listan", () => {
    const list = [activity("son", 7, "10:00"), activity("tis-kvall", 2, "18:30"), activity("tis-eftermiddag", 2, "16:00")];
    expect(sortByWeek(list).map(({ id }) => id)).toEqual(["tis-eftermiddag", "tis-kvall", "son"]);
    expect(list[0]?.id).toBe("son");
  });
});

describe("groupByWeekday", () => {
  it("ger alla sju dagar med måndag först, även dagar utan verksamhet, och sorterar inom dagen", () => {
    const days = groupByWeekday([
      activity("son", 7, "10:00"),
      activity("tis-kvall", 2, "18:30"),
      activity("tis-eftermiddag", 2, "16:00"),
    ]);
    expect(days.map(({ weekday }) => weekday)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(days.map(({ activities }) => activities.map(({ id }) => id))).toEqual([
      [],
      ["tis-eftermiddag", "tis-kvall"],
      [],
      [],
      [],
      [],
      ["son"],
    ]);
  });
});

describe("matchesAudience", () => {
  it("visar allt när filtret är Alla", () => {
    expect(matchesAudience("children", "all")).toBe(true);
    expect(matchesAudience("all", "all")).toBe(true);
  });

  it("visar annars målgruppens egen verksamhet och det som är för alla", () => {
    expect(matchesAudience("women", "women")).toBe(true);
    expect(matchesAudience("all", "women")).toBe(true);
    expect(matchesAudience("youth", "women")).toBe(false);
  });
});

describe("formatTimeRange", () => {
  it("visar start och slut, eller bara start när sluttid saknas", () => {
    expect(formatTimeRange({ start: "16:00", end: "17:30" })).toBe("16:00–17:30");
    expect(formatTimeRange({ start: "12:15", end: null })).toBe("12:15");
  });
});
