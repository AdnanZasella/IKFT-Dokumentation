import { describe, expect, it } from "vitest";

import {
  dayOfMonth,
  formatDayMonth,
  formatFullDate,
  formatMonth,
  formatMonthYear,
  formatWeekday,
  formatWeekdayShort,
  isFriday,
} from "./dates";

// Vitest körs i America/New_York, där ett datum tolkat i lokal tid skulle hamna en dag fel.
describe("datum på svenska och arabiska", () => {
  it("skriver månaden med stor bokstav på svenska och med arabiskt namn och västerländska siffror", () => {
    expect(formatMonthYear("2026-12", "sv")).toBe("December 2026");
    expect(formatMonthYear("2026-12", "ar")).toBe("ديسمبر 2026");
    expect(formatMonth("2027-01", "sv")).toBe("Januari");
  });

  it("ger rätt veckodag för datumet", () => {
    expect(formatWeekdayShort("2026-12-21", "sv")).toBe("Mån");
    expect(formatWeekdayShort("2026-12-01", "sv")).toBe("Tis");
    expect(formatWeekdayShort("2026-12-21", "ar")).toBe("الاثنين");
  });

  it("skriver dagens datum och veckodagarna i schemat", () => {
    expect(formatDayMonth("2026-12-21", "sv")).toBe("Måndag 21 december");
    expect(formatDayMonth("2026-12-21", "ar")).toBe("الاثنين، 21 ديسمبر");
    expect(formatWeekday(1, "sv")).toBe("Måndag");
    expect(formatWeekday(5, "sv")).toBe("Fredag");
    expect(formatWeekday(7, "sv")).toBe("Söndag");
    expect(formatWeekday(5, "ar")).toBe("الجمعة");
  });

  it("skriver dag, månad och år för artiklar", () => {
    expect(formatFullDate("2026-12-14", "sv")).toBe("14 december 2026");
    expect(formatFullDate("2026-12-14", "ar")).toBe("14 ديسمبر 2026");
  });

  it("känner igen fredagar och dagen i månaden", () => {
    expect(isFriday("2026-12-04")).toBe(true);
    expect(isFriday("2026-12-05")).toBe(false);
    expect(dayOfMonth("2026-12-04")).toBe(4);
  });
});
