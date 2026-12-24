/**
 * Sammanställer ett år ur exempeldatan, för skissen av Rapporter (docs/01, Rapport-/exportfunktion).
 *
 * BARA FÖR SKISSEN: backenden räknar i det riktiga systemet. Skissen tar inte hänsyn till hemkommun, medlemsavgift eller
 * taken per vecka och år, och det står på sidan.
 */
import { GRANT_RULES, personById, type Session, sessionReasons, SESSIONS } from "./data";
import { ageOn, type GrantReason } from "./grantStatus";
import { MEETINGS } from "./meetingsData";

export interface ReportSession {
  /** Löpnummer per år, så att sammankomsten går att hitta vid en kontroll. */
  number: number;
  session: Session;
  /** Skälen till att den inte räknas. Tom när den räknas. */
  reasons: GrantReason[];
  /** Deltagartillfällen som räknas. */
  occasions: number;
}

export interface Report {
  sessions: ReportSession[];
  countedSessions: number;
  occasions: number;
  members: { id: string; name: string; occasions: number }[];
  meetings: number;
}

export function buildReport(year: number): Report {
  const inYear = (date: string) => date.startsWith(`${year}-`);
  const perMember = new Map<string, number>();

  const sessions = SESSIONS.filter((session) => session.status === "COMPLETED" && inYear(session.date))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
    .map((session, index) => {
      const reasons = sessionReasons(session);
      const counted = reasons.length === 0 ? session.presentIds.filter((id) => hasGrantAge(id, session.date)) : [];
      counted.forEach((id) => perMember.set(id, (perMember.get(id) ?? 0) + 1));
      return { number: index + 1, session, reasons, occasions: counted.length };
    });

  return {
    sessions,
    countedSessions: sessions.filter(({ reasons }) => reasons.length === 0).length,
    occasions: sessions.reduce((sum, { occasions }) => sum + occasions, 0),
    members: [...perMember]
      .map(([id, occasions]) => ({ id, name: personById(id).name, occasions }))
      .sort((a, b) => b.occasions - a.occasions || a.name.localeCompare(b.name, "sv")),
    meetings: MEETINGS.filter((meeting) => inYear(meeting.date)).length,
  };
}

function hasGrantAge(id: string, date: string): boolean {
  const age = ageOn(personById(id).birthDate, date);
  return age >= GRANT_RULES.minAge && age <= GRANT_RULES.maxAge;
}
