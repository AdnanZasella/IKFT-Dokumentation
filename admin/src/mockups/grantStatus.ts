/**
 * Räknar ut om en sammankomst räknas för verksamhetsbidraget (docs/01 och docs/03), för skisserna av Fas 2 och 5.
 *
 * BARA FÖR SKISSERNA: i det riktiga systemet räknas detta i backenden, med gränser som Admin kan ändra.
 */
export type Category = "CHILDREN_YOUTH" | "EDUCATION" | "CULTURE" | "RELIGIOUS";

export interface GrantRules {
  minAge: number;
  maxAge: number;
  minParticipants: number;
  minMinutes: number;
  /** Kategorierna som räknas. Vilka det är ska bekräftas med kommunen (docs/06). */
  categories: readonly Category[];
}

export interface GrantInput {
  /** `HH:mm` */
  start: string;
  end: string | null;
  leader: string | null;
  category: Category;
  studyAssociation: boolean;
  /** De närvarandes ålder på sammankomstens dag. */
  ages: readonly number[];
}

export type GrantReason = "TOO_SHORT" | "TOO_FEW" | "NO_LEADER" | "CATEGORY" | "STUDY_ASSOCIATION";

/** Alla skäl till att sammankomsten inte räknas. En tom lista betyder att den räknas. */
export function grantReasons(session: GrantInput, rules: GrantRules): GrantReason[] {
  const reasons: GrantReason[] = [];
  if (durationMinutes(session.start, session.end) < rules.minMinutes) {
    reasons.push("TOO_SHORT");
  }
  if (session.ages.filter((age) => isGrantAge(age, rules)).length < rules.minParticipants) {
    reasons.push("TOO_FEW");
  }
  if (session.leader === null) {
    reasons.push("NO_LEADER");
  }
  if (!rules.categories.includes(session.category)) {
    reasons.push("CATEGORY");
  }
  if (session.studyAssociation) {
    reasons.push("STUDY_ASSOCIATION");
  }
  return reasons;
}

/** Om en deltagare i den åldern räknas för bidraget. Båda gränserna är med: 7 och 25 år räknas. */
export function isGrantAge(age: number, rules: GrantRules): boolean {
  return age >= rules.minAge && age <= rules.maxAge;
}

/** Längden i minuter. 0 när en av tiderna saknas, eller när slutet ligger före starten. */
function durationMinutes(start: string, end: string | null): number {
  return start && end ? Math.max(0, toMinutes(end) - toMinutes(start)) : 0;
}

function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Åldern den dag sammankomsten hölls. Båda datumen är `YYYY-MM-DD`. */
export function ageOn(birthDate: string, date: string): number {
  const years = Number(date.slice(0, 4)) - Number(birthDate.slice(0, 4));
  // Månad och dag jämförs som text: "12-21" kommer efter "12-20".
  return date.slice(5) < birthDate.slice(5) ? years - 1 : years;
}
