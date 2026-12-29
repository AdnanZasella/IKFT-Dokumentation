/**
 * Exempeldata för skisserna av senare faser. Allt är påhittat, inga riktiga personer. Verksamheterna är desamma som i
 * hemsidans exempel (`web/src/data/example/activities.json`). Dagen är fast, så att skisserna alltid ser likadana ut.
 */
import type { Language } from "../i18n/language";
import { ageOn, type Category, type GrantReason, grantReasons, type GrantRules, isGrantAge } from "./grantStatus";

/** "I dag" i skisserna: en tisdag, som har två verksamheter i schemat (`GROUPS`). */
export const TODAY = "2026-12-22";

/** Gränserna ur docs/03. I det riktiga systemet är de inställningar som Admin kan ändra. */
export const GRANT_RULES: GrantRules = {
  minAge: 7,
  maxAge: 25,
  minParticipants: 3,
  minMinutes: 60,
  categories: ["CHILDREN_YOUTH", "EDUCATION", "CULTURE"],
};

type Translated = Record<Language, string>;

export interface Person {
  id: string;
  name: string;
  /** `YYYY-MM-DD`. Används bara för att räkna ut åldersgruppen, och visas aldrig i skisserna (docs/05). */
  birthDate: string;
}

const person = (id: string, name: string, birthDate: string): Person => ({ id, name, birthDate });

const CHILDREN = [
  person("c1", "Sara Exempeldotter", "2016-05-11"),
  person("c2", "Ali Testberg", "2017-02-03"),
  person("c3", "Mona Provsson", "2015-09-27"),
  person("c4", "Ibrahim Exempelberg", "2018-11-30"),
  person("c5", "Lina Testkvist", "2020-08-14"),
];

const YOUTH = [
  person("y1", "Yusuf Exempelzade", "2009-03-12"),
  person("y2", "Omar Testberg", "2007-06-25"),
  person("y3", "Amira Provsson", "2011-01-08"),
  person("y4", "Elias Testsson", "2012-04-19"),
  person("y5", "Nora Exempelberg", "2004-10-02"),
  person("y6", "Bilal Provdahl", "2010-07-15"),
  person("y7", "Hana Testkvist", "2013-02-21"),
  person("y8", "Adam Exempelsson", "2002-05-06"),
  person("y9", "Maryam Provberg", "2008-09-09"),
];

const ADULTS = [
  person("a1", "Berit Exempelsson", "1980-04-12"),
  person("a2", "Hassan Provsson", "1975-12-01"),
  person("a3", "Dina Testdotter", "1991-03-23"),
  person("a4", "Karin Provkvist", "1968-06-17"),
];

const PEOPLE: readonly Person[] = [...CHILDREN, ...YOUTH, ...ADULTS];
const ids = (people: readonly Person[]) => people.map(({ id }) => id);

export const LEADERS = ["Leila Provkvist", "Cemal Provsson", "Samir Testdahl"] as const;

export interface Group {
  id: string;
  name: Translated;
  place: Translated;
  category: Category;
  /** Bedrivs med ett studieförbund, som redan ger bidrag. Räknas då inte för kommunens bidrag (docs/03). */
  studyAssociation: boolean;
  /** 1 = måndag … 7 = söndag, och `HH:mm`. */
  schedule: { weekday: number; start: string; end: string };
  leader: string;
  /** Publiceringsflaggan: visas på hemsidan. */
  published: boolean;
  /** Ordinarie deltagare. */
  participantIds: readonly string[];
}

export const GROUPS: readonly Group[] = [
  {
    id: "koranlasning",
    name: { sv: "Koranläsning", ar: "تلاوة القرآن" },
    place: { sv: "Lilla salen", ar: "القاعة الصغيرة" },
    category: "RELIGIOUS",
    studyAssociation: false,
    schedule: { weekday: 1, start: "16:00", end: "17:30" },
    leader: "Samir Testdahl",
    published: true,
    participantIds: ids(CHILDREN),
  },
  {
    id: "laxhjalp",
    name: { sv: "Läxhjälp", ar: "المساعدة في الواجبات المدرسية" },
    place: { sv: "Studierummet", ar: "غرفة الدراسة" },
    category: "EDUCATION",
    studyAssociation: false,
    schedule: { weekday: 2, start: "16:00", end: "17:00" },
    leader: "Leila Provkvist",
    published: true,
    participantIds: ids(CHILDREN),
  },
  {
    id: "ungdomstraff",
    name: { sv: "Ungdomsträff", ar: "لقاء الشباب" },
    place: { sv: "Stora salen", ar: "القاعة الكبيرة" },
    category: "CHILDREN_YOUTH",
    studyAssociation: false,
    schedule: { weekday: 3, start: "17:30", end: "19:00" },
    leader: "Leila Provkvist",
    published: true,
    participantIds: ids(YOUTH),
  },
  {
    id: "arabiska",
    name: { sv: "Arabiska", ar: "اللغة العربية" },
    place: { sv: "Studierummet", ar: "غرفة الدراسة" },
    category: "EDUCATION",
    studyAssociation: true,
    schedule: { weekday: 2, start: "18:30", end: "20:00" },
    leader: "Cemal Provsson",
    published: true,
    participantIds: ids(ADULTS),
  },
  {
    id: "fotboll",
    name: { sv: "Fotboll", ar: "كرة القدم" },
    place: { sv: "Idrottshallen", ar: "الصالة الرياضية" },
    category: "CHILDREN_YOUTH",
    studyAssociation: false,
    schedule: { weekday: 6, start: "13:00", end: "15:00" },
    leader: "Cemal Provsson",
    published: false,
    participantIds: ids(YOUTH),
  },
];

export type SessionStatus = "PLANNED" | "COMPLETED" | "CANCELLED";

export interface Session {
  id: string;
  group: Group;
  /** `YYYY-MM-DD` */
  date: string;
  start: string;
  end: string;
  leader: string | null;
  status: SessionStatus;
  presentIds: readonly string[];
}

function groupById(id: string): Group {
  const group = GROUPS.find((candidate) => candidate.id === id);
  if (!group) {
    throw new Error(`Okänd verksamhet i exempeldatan: ${id}`);
  }
  return group;
}

const session = (
  groupId: string,
  date: string,
  time: `${string}–${string}`,
  leader: string | null,
  status: SessionStatus,
  presentIds: readonly string[] = [],
): Session => {
  const [start = "", end = ""] = time.split("–");
  return { id: `${groupId}-${date}`, group: groupById(groupId), date, start, end, leader, status, presentIds };
};

/**
 * Sammankomsterna, de senaste dagarna först. De följer schemat i `GROUPS` (`data.test.ts`). De tidigare visar olika skäl
 * till att en sammankomst inte räknas.
 */
export const SESSIONS: readonly Session[] = [
  session("laxhjalp", TODAY, "16:00–17:00", "Leila Provkvist", "PLANNED"),
  session("arabiska", TODAY, "18:30–20:00", "Cemal Provsson", "PLANNED"),
  session("koranlasning", "2026-12-21", "16:00–17:30", "Samir Testdahl", "COMPLETED", ["c1", "c2", "c3", "c4"]),
  session("fotboll", "2026-12-19", "13:00–13:50", "Cemal Provsson", "COMPLETED", ["y1", "y2", "y4", "y6", "y8"]),
  session("ungdomstraff", "2026-12-16", "17:30–19:00", null, "COMPLETED", ["y1", "y3"]),
  session("laxhjalp", "2026-12-15", "16:00–17:00", "Leila Provkvist", "COMPLETED", ["c1", "c2", "c3", "c4"]),
  session("arabiska", "2026-12-15", "18:30–20:00", "Cemal Provsson", "COMPLETED", ["a1", "a2", "a3", "a4"]),
  session("fotboll", "2026-12-12", "13:00–15:00", "Cemal Provsson", "CANCELLED"),
  session("ungdomstraff", "2026-12-09", "17:30–19:00", "Leila Provkvist", "COMPLETED", [
    "y1",
    "y2",
    "y3",
    "y4",
    "y5",
    "y6",
    "y7",
  ]),
  // c5 är 6 år och räknas inte, men de andra tre räcker för sammankomsten.
  session("laxhjalp", "2026-12-08", "16:00–17:00", "Leila Provkvist", "COMPLETED", ["c1", "c2", "c3", "c5"]),
  session("fotboll", "2026-12-05", "13:00–15:00", "Cemal Provsson", "COMPLETED", ["y1", "y2", "y4", "y6", "y8", "y9"]),
];

export function personById(id: string): Person {
  const found = PEOPLE.find((candidate) => candidate.id === id);
  if (!found) {
    throw new Error(`Okänd person i exempeldatan: ${id}`);
  }
  return found;
}

/** Åldersgruppen på dagen, med samma namn som i medlemsregistret. Den exakta åldern visas inte (docs/05). */
export function ageGroupOn(birthDate: string, date: string): "YOUNGER" | "YOUTH" | "OLDER" {
  const age = ageOn(birthDate, date);
  if (isGrantAge(age, GRANT_RULES)) {
    return "YOUTH";
  }
  return age < GRANT_RULES.minAge ? "YOUNGER" : "OLDER";
}

/** Skälen till att en sammankomst inte räknas för bidrag, med exempeldatans gränser. */
export function sessionReasons(
  details: Pick<Session, "group" | "date" | "start" | "leader" | "presentIds"> & { end: string | null },
): GrantReason[] {
  return grantReasons(
    {
      start: details.start,
      end: details.end,
      leader: details.leader,
      category: details.group.category,
      studyAssociation: details.group.studyAssociation,
      ages: details.presentIds.map((id) => ageOn(personById(id).birthDate, details.date)),
    },
    GRANT_RULES,
  );
}
