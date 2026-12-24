/**
 * Texterna till skisserna av senare faser (`src/mockups/`) på svenska. De slås ihop med `sv.ts`, men ligger för sig så
 * att de är lätta att ta bort när en skiss ersätts av en riktig sida.
 */
export const mockupsSv = {
  "nav.sessions": "Sammankomster",

  "mockup.tag": "Skiss",
  "mockup.title": "Skiss, Fas {phase}: sidan är inte byggd än.",
  "mockup.text": "Allt är påhittad exempeldata. Du kan klicka och prova, men inget sparas.",
  "mockup.notSaved": "Det här är en skiss. Inget sparades.",

  "sessions.intro": "Dagens och tidigare sammankomster, och om de räknas för kommunens bidrag.",
  "sessions.register": "Registrera närvaro",
  "sessions.registerFor": "Registrera närvaro för {name}",
  "sessions.filters": "Filtrera sammankomster",
  "sessions.group": "Verksamhet",
  "sessions.status": "Status",
  "sessions.all": "Alla",
  "sessions.today": "I dag, {date}",
  "sessions.earlier": "Tidigare",
  "sessions.empty": "Inga sammankomster matchar.",
  "sessions.participants": "Deltagare: {count}",
  "sessions.leader": "Ledare: {name}",
  "sessions.noLeader": "Ingen ledare",
  "sessions.counts": "Räknas för bidrag",
  "sessions.countsNot": "Räknas inte",
  "sessions.status.PLANNED": "Ej registrerad",
  "sessions.status.COMPLETED": "Genomförd",
  "sessions.status.CANCELLED": "Inställd",

  "grant.TOO_SHORT": "Under {minutes} minuter",
  "grant.TOO_FEW": "Färre än {count} deltagare {from}–{to} år",
  "grant.NO_LEADER": "Ingen ledare angiven",
  "grant.CATEGORY": "Kategorin räknas inte för bidrag",
  "grant.STUDY_ASSOCIATION": "Bedrivs med ett studieförbund",

  "attendance.intro": "Bocka av den som är på plats. Det går att rätta i efterhand.",
  "attendance.back": "Till sammankomsterna",
  "attendance.session": "Sammankomst",
  "attendance.start": "Start",
  "attendance.end": "Slut",
  "attendance.leader": "Ledare",
  "attendance.participants": "Deltagare ({count})",
  "attendance.markAll": "Markera alla",
  "attendance.unmarkAll": "Avmarkera alla",
  "attendance.summary": "Sammanfattning",
  "attendance.present": "{count} av {total} närvarande",
  "attendance.meets": "Uppfyller villkoren för bidrag",
  "attendance.meetsNot": "Räknas inte för bidrag",
  "attendance.stillSaved": "Närvaron registreras ändå, men räknas inte i bidragsunderlaget.",
  "attendance.rulesNote": "Villkoren är inställningar, inte fasta regler, och kan ändras av Admin.",
  "attendance.save": "Spara närvaro",
} as const;
