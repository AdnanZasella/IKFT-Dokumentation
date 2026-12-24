import { describe, expect, it } from "vitest";

import { buildReport } from "./report";

describe("buildReport", () => {
  const report = buildReport(2026);

  it("räknar bara genomförda sammankomster och numrerar dem i datumordning", () => {
    expect(report.sessions).toHaveLength(8);
    expect(report.sessions.map(({ number }) => number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(report.sessions[0]?.session.date).toBe("2026-12-05");
    expect(report.sessions.at(-1)?.session.date).toBe("2026-12-21");
    expect(report.sessions.some(({ session }) => session.status !== "COMPLETED")).toBe(false);
  });

  it("räknar bara deltagare 7–25 år på sammankomster som räknas", () => {
    expect(report.countedSessions).toBe(4);
    // Läxhjälpen 8 december hade fyra deltagare, men en var 6 år.
    expect(report.sessions.find(({ session }) => session.date === "2026-12-08")?.occasions).toBe(3);
    expect(report.occasions).toBe(20);
  });

  it("fördelar deltagartillfällena per medlem, flest först, med samma summa", () => {
    expect(report.members).toHaveLength(13);
    expect(report.members[0]?.occasions).toBe(2);
    expect(report.members.at(-1)?.occasions).toBe(1);
    expect(report.members.reduce((sum, { occasions }) => sum + occasions, 0)).toBe(report.occasions);
  });

  it("räknar årets möten, och är tom för ett år utan uppgifter", () => {
    expect(report.meetings).toBe(3);
    expect(buildReport(2025)).toMatchObject({ sessions: [], occasions: 0, members: [], meetings: 0 });
  });
});
