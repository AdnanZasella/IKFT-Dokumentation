import { describe, expect, it } from "vitest";

import { nextDate, stockholmInstant, stockholmOffsetMinutes, stockholmTime, toMinutes, toTime } from "./stockholm";

// Vitest körs i America/New_York (vitest.config.ts). Allt nedan ska ändå räknas i svensk tid.
describe("stockholmTime", () => {
  it("ger svenskt datum och klockslag på vintern (UTC+1) och sommaren (UTC+2)", () => {
    expect(stockholmTime(new Date("2026-12-21T12:00:00Z"))).toEqual({ date: "2026-12-21", minutes: 13 * 60 });
    expect(stockholmTime(new Date("2027-06-21T12:00:00Z"))).toEqual({ date: "2027-06-21", minutes: 14 * 60 });
  });

  it("byter datum vid svensk midnatt, inte vid midnatt i datorns tidszon", () => {
    expect(stockholmTime(new Date("2026-12-21T23:30:00Z"))).toEqual({ date: "2026-12-22", minutes: 30 });
  });
});

describe("stockholmOffsetMinutes", () => {
  it("är 60 på vintern och 120 på sommaren", () => {
    expect(stockholmOffsetMinutes(new Date("2027-01-15T12:00:00Z"))).toBe(60);
    expect(stockholmOffsetMinutes(new Date("2027-07-15T12:00:00Z"))).toBe(120);
  });
});

describe("stockholmInstant", () => {
  it("ger rätt tidpunkt på vintern och sommaren", () => {
    expect(stockholmInstant("2026-12-21", "13:26").toISOString()).toBe("2026-12-21T12:26:00.000Z");
    expect(stockholmInstant("2027-06-21", "13:14").toISOString()).toBe("2027-06-21T11:14:00.000Z");
  });

  it("ger rätt tidpunkt de dagar sommartiden börjar och slutar", () => {
    expect(stockholmInstant("2027-03-28", "05:17").toISOString()).toBe("2027-03-28T03:17:00.000Z");
    expect(stockholmInstant("2027-03-28", "01:30").toISOString()).toBe("2027-03-28T00:30:00.000Z");
    expect(stockholmInstant("2027-10-31", "05:14").toISOString()).toBe("2027-10-31T04:14:00.000Z");
  });
});

describe("toMinutes, toTime och nextDate", () => {
  it("räknar om mellan klockslag och minuter", () => {
    expect(toMinutes("06:31")).toBe(391);
    expect(toTime(391)).toBe("06:31");
    expect(toTime(0)).toBe("00:00");
  });

  it("ger dagen efter, även vid månads- och årsskifte", () => {
    expect(nextDate("2027-02-28")).toBe("2027-03-01");
    expect(nextDate("2026-12-31")).toBe("2027-01-01");
  });
});
