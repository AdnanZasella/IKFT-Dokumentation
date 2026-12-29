import { describe, expect, it } from "vitest";

import { SESSIONS } from "./data";

/** 1 = måndag … 7 = söndag, som i schemat. Räknas i UTC, så att datorns tidszon inte flyttar dagen. */
function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
}

describe("exempeldatans sammankomster", () => {
  // Sluttiden jämförs inte: fotbollen 19 december slutade tidigt, för att visa skälet "Under 60 minuter".
  it.each(SESSIONS.map((session) => ({ id: session.id, session })))(
    "$id ligger på verksamhetens veckodag och starttid",
    ({ session }) => {
      expect({ weekday: weekdayOf(session.date), start: session.start }).toEqual({
        weekday: session.group.schedule.weekday,
        start: session.group.schedule.start,
      });
    },
  );
});
