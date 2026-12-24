/**
 * Kontrollerar raderna i en fil med bönetider, med reglerna i docs/02 (Bönetider: import och visning): varje dag exakt
 * en gång, och giltiga tider i rätt ordning.
 *
 * BARA FÖR SKISSEN: i det riktiga systemet läser och kontrollerar backenden filen.
 */
export const PRAYER_COLUMNS = ["fajr", "shuruq", "dhuhr", "asr", "maghrib", "isha"] as const;

export type PrayerRow = { date: string } & Record<(typeof PRAYER_COLUMNS)[number], string>;

export type RowError = "INVALID_TIME" | "WRONG_ORDER" | "DUPLICATE_DAY";

export interface PrayerCheck {
  /** Felet för varje rad, i radernas ordning. `null` när raden är rätt. */
  errors: (RowError | null)[];
  /** Dagarna i perioden som saknas i filen. */
  missingDays: string[];
}

export function checkPrayerRows(rows: readonly PrayerRow[], days: readonly string[]): PrayerCheck {
  return {
    errors: rows.map((row, index) => {
      if (rows.findIndex((other) => other.date === row.date) < index) {
        return "DUPLICATE_DAY";
      }
      const times = PRAYER_COLUMNS.map((column) => row[column]);
      if (!times.every((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time))) {
        return "INVALID_TIME";
      }
      // "HH:mm" med inledande nolla går att jämföra som text.
      return times.every((time, i) => i === 0 || (times[i - 1] ?? "") < time) ? null : "WRONG_ORDER";
    }),
    missingDays: days.filter((day) => !rows.some((row) => row.date === day)),
  };
}

/** Exempelfilernas period. En riktig fil har hela året. */
export const EXAMPLE_DAYS = ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05"] as const;

const VALID_FILE: readonly PrayerRow[] = [
  { date: "2027-01-01", fajr: "06:29", shuruq: "08:59", dhuhr: "12:16", asr: "13:19", maghrib: "15:32", isha: "18:02" },
  { date: "2027-01-02", fajr: "06:29", shuruq: "08:59", dhuhr: "12:16", asr: "13:20", maghrib: "15:33", isha: "18:03" },
  { date: "2027-01-03", fajr: "06:29", shuruq: "08:58", dhuhr: "12:17", asr: "13:21", maghrib: "15:35", isha: "18:04" },
  { date: "2027-01-04", fajr: "06:28", shuruq: "08:58", dhuhr: "12:17", asr: "13:22", maghrib: "15:36", isha: "18:05" },
  { date: "2027-01-05", fajr: "06:28", shuruq: "08:57", dhuhr: "12:18", asr: "13:23", maghrib: "15:38", isha: "18:06" },
];

/** Påhittade tider. Filen med fel har en tid i fel ordning, en omöjlig tid, en dubblett och en dag som saknas. */
export const EXAMPLE_FILES = {
  invalid: VALID_FILE.map((row, index) => {
    switch (index) {
      case 1:
        return { ...row, asr: "11:20" };
      case 2:
        return { ...row, isha: "28:04" };
      case 4:
        return { ...row, date: "2027-01-04" };
      default:
        return row;
    }
  }),
  valid: VALID_FILE,
} as const;
