import { describe, expect, it } from "vitest";

import type { PrayerDay } from "../data";
import { monthToShow, nextPrayer } from "./prayer";

// Egna testdagar, oberoende av exempeldatan. Måndag 21 december har samma tider som designförslaget.
const DEC_21: PrayerDay = {
  date: "2026-12-21",
  fajr: "06:31",
  shuruq: "08:58",
  dhuhr: "12:14",
  asr: "13:26",
  maghrib: "15:27",
  isha: "17:22",
};
const DEC_22: PrayerDay = { ...DEC_21, date: "2026-12-22" };
const DAYS = [DEC_21, DEC_22];

/** Svensk vintertid är UTC+1, så `local("12:14")` är 12:14 i Stockholm den 21 december. */
const local = (time: string, date = "2026-12-21") => new Date(`${date}T${time}+01:00`);

describe("monthToShow", () => {
  const months = ["2026-12", "2027-01", "2027-02"];

  it("ger innevarande månad, räknat i svensk tid", () => {
    expect(monthToShow(new Date("2027-01-15T12:00:00Z"), months)).toBe("2027-01");
    // 00:30 den 1 januari i Stockholm.
    expect(monthToShow(new Date("2026-12-31T23:30:00Z"), months)).toBe("2027-01");
  });

  it("ger den första månaden före tiderna och den sista efter dem", () => {
    expect(monthToShow(new Date("2026-11-15T12:00:00Z"), months)).toBe("2026-12");
    expect(monthToShow(new Date("2028-01-15T12:00:00Z"), months)).toBe("2027-02");
  });

  it("ger undefined när det inte finns några månader", () => {
    expect(monthToShow(new Date("2027-01-15T12:00:00Z"), [])).toBeUndefined();
  });
});

describe("nextPrayer", () => {
  it("ger fajr före gryningen", () => {
    expect(nextPrayer(local("05:00:00"), DAYS)).toEqual({
      prayer: "fajr",
      date: "2026-12-21",
      time: "06:31",
      minutesUntil: 91,
    });
  });

  it("hoppar över soluppgången, som inte är en bön", () => {
    expect(nextPrayer(local("08:00:00"), DAYS)?.prayer).toBe("dhuhr");
  });

  it("ger asr om 1 timme och 12 minuter vid dhuhr, som i designförslaget", () => {
    expect(nextPrayer(local("12:14:00"), DAYS)).toMatchObject({ prayer: "asr", minutesUntil: 72 });
  });

  it("räknar en bön som passerad när dess minut har börjat", () => {
    expect(nextPrayer(local("13:25:30"), DAYS)).toMatchObject({ prayer: "asr", minutesUntil: 1 });
    expect(nextPrayer(local("13:26:00"), DAYS)).toMatchObject({ prayer: "maghrib", minutesUntil: 121 });
  });

  it("ger morgondagens fajr efter isha", () => {
    expect(nextPrayer(local("20:00:00"), DAYS)).toEqual({
      prayer: "fajr",
      date: "2026-12-22",
      time: "06:31",
      minutesUntil: 4 * 60 + 391,
    });
  });

  it("räknar dagen i svensk tid efter midnatt", () => {
    // 00:30 den 22 december i Stockholm är fortfarande den 21 december i New York, där testerna körs.
    expect(nextPrayer(new Date("2026-12-21T23:30:00Z"), DAYS)).toMatchObject({ prayer: "fajr", date: "2026-12-22" });
  });

  it("räknar med att natten då sommartiden börjar är en timme kortare", () => {
    const days: PrayerDay[] = [
      { ...DEC_21, date: "2027-03-27", isha: "20:18" },
      { ...DEC_21, date: "2027-03-28", fajr: "05:17" },
    ];
    // Från 21:00 vintertid till 05:17 sommartid är 7 timmar och 17 minuter, inte 8 timmar och 17 minuter.
    expect(nextPrayer(new Date("2027-03-27T21:00:00+01:00"), days)).toMatchObject({
      prayer: "fajr",
      date: "2027-03-28",
      minutesUntil: 7 * 60 + 17,
    });
  });

  it("ger null när dagen saknar tider", () => {
    expect(nextPrayer(local("12:00:00", "2026-12-25"), DAYS)).toBeNull();
  });

  it("ger null efter isha på sista dagen med tider", () => {
    expect(nextPrayer(local("20:00:00", "2026-12-22"), DAYS)).toBeNull();
  });
});
