import { describe, expect, it } from "vitest";

import { checkPrayerRows, type PrayerRow } from "./prayerImport";

const row = (date: string, times: Partial<PrayerRow> = {}): PrayerRow => ({
  date,
  fajr: "06:29",
  shuruq: "08:59",
  dhuhr: "12:16",
  asr: "13:19",
  maghrib: "15:32",
  isha: "18:02",
  ...times,
});

const DAYS = ["2027-01-01", "2027-01-02"];

describe("checkPrayerRows", () => {
  it("godkänner en rad per dag med tider i rätt ordning", () => {
    expect(checkPrayerRows(DAYS.map((day) => row(day)), DAYS)).toEqual({ errors: [null, null], missingDays: [] });
  });

  it("hittar tider som inte finns", () => {
    const { errors } = checkPrayerRows([row("2027-01-01", { asr: "25:10" }), row("2027-01-02", { isha: "" })], DAYS);
    expect(errors).toEqual(["INVALID_TIME", "INVALID_TIME"]);
  });

  it("hittar tider i fel ordning, även när två är lika", () => {
    const { errors } = checkPrayerRows(
      [row("2027-01-01", { asr: "11:19" }), row("2027-01-02", { asr: "12:16" })],
      DAYS,
    );
    expect(errors).toEqual(["WRONG_ORDER", "WRONG_ORDER"]);
  });

  it("hittar dagar som finns två gånger och dagar som saknas", () => {
    const result = checkPrayerRows([row("2027-01-01"), row("2027-01-01")], DAYS);
    expect(result).toEqual({ errors: [null, "DUPLICATE_DAY"], missingDays: ["2027-01-02"] });
  });
});
