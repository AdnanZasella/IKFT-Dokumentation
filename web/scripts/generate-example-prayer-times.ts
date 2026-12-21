/**
 * Skapar exempelbönetider för hemsidans prototyp: src/data/example/prayer-times.json.
 *
 * Tiderna är PÅHITTADE för prototypen och är inte moskéns tider. Moskén har egna tider för hela året, som Admin
 * importerar från en fil i Fas 4 (docs/02-hemsida.md). Här räknas rimliga tider fram för Trollhättan med vanliga
 * solformler, så att tabellen ser ut som den kommer att göra:
 *
 * - soluppgång och solnedgång när solens överkant når horisonten (−0,833°)
 * - dhuhr två minuter efter middag, maghrib tre minuter efter solnedgång
 * - asr när skuggan är föremålets längd plus middagsskuggan (skuggfaktor 1)
 * - fajr och isha med "en sjundedel av natten" före soluppgången och efter solnedgången, en vanlig regel på
 *   nordliga breddgrader där solen på sommaren aldrig går 18° under horisonten
 *
 * Kör med `npm run gen:example-data` och checka in JSON-filen. Ett test (src/data/example-data.test.ts) kontrollerar
 * filen med samma regler som importen ska ha.
 */
import { writeFileSync } from "node:fs";

import { nextDate, stockholmTime, toTime } from "../src/lib/stockholm.ts";

const FIRST_DATE = "2026-12-01";
const LAST_DATE = "2027-12-31";

// Trollhättan, ungefär.
const LATITUDE = 58.28;
const LONGITUDE = 12.29;

const OUTPUT = new URL("../src/data/example/prayer-times.json", import.meta.url);

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;

interface Sun {
  /** Solens deklination, radianer. */
  declination: number;
  /** Tidsekvationen, minuter. */
  equationOfTime: number;
}

/** NOAA:s förenklade formler, noggranna på någon minut. */
function sun(date: string): Sun {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  const dayOfYear = (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86_400_000 + 1;
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  return {
    declination:
      0.006918 -
      0.399912 * Math.cos(g) +
      0.070257 * Math.sin(g) -
      0.006758 * Math.cos(2 * g) +
      0.000907 * Math.sin(2 * g) -
      0.002697 * Math.cos(3 * g) +
      0.00148 * Math.sin(3 * g),
    equationOfTime:
      229.18 *
      (0.000075 +
        0.001868 * Math.cos(g) -
        0.032077 * Math.sin(g) -
        0.014615 * Math.cos(2 * g) -
        0.040849 * Math.sin(2 * g)),
  };
}

/** Timvinkeln i grader när solen står på höjden `altitude` (grader). */
function hourAngle(altitude: number, declination: number): number {
  const latitude = rad(LATITUDE);
  const cos =
    (Math.sin(rad(altitude)) - Math.sin(latitude) * Math.sin(declination)) /
    (Math.cos(latitude) * Math.cos(declination));
  if (cos < -1 || cos > 1) {
    throw new Error(`Solen når inte höjden ${altitude}° på ${LATITUDE}° nord`);
  }
  return deg(Math.acos(cos));
}

/** Klockslaget i svensk tid för en tidpunkt angiven som minuter efter midnatt UTC samma dag. */
function localTime(date: string, utcMinutes: number): string {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  const instant = new Date(Date.UTC(year, month - 1, day) + Math.round(utcMinutes) * 60_000);
  return toTime(stockholmTime(instant).minutes);
}

function day(date: string) {
  const { declination, equationOfTime } = sun(date);
  const noon = 720 - 4 * LONGITUDE - equationOfTime;
  const sunHalfDay = 4 * hourAngle(-0.833, declination);
  const sunrise = noon - sunHalfDay;
  const sunset = noon + sunHalfDay;
  const seventhOfNight = (1440 - 2 * sunHalfDay) / 7;
  const asrAltitude = deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(LATITUDE) - declination)))));
  return {
    date,
    fajr: localTime(date, sunrise - seventhOfNight),
    shuruq: localTime(date, sunrise),
    dhuhr: localTime(date, noon + 2),
    asr: localTime(date, noon + 4 * hourAngle(asrAltitude, declination)),
    maghrib: localTime(date, sunset + 3),
    isha: localTime(date, sunset + 3 + seventhOfNight),
  };
}

const days = [];
for (let date = FIRST_DATE; date <= LAST_DATE; date = nextDate(date)) {
  days.push(day(date));
}

const description =
  "Påhittade exempeltider för hemsidans prototyp, framräknade av scripts/generate-example-prayer-times.ts. Inte moskéns tider.";

// En dag per rad, så att filen går att läsa och ändringar syns tydligt i en diff.
const json = [
  "{",
  `  "description": ${JSON.stringify(description)},`,
  `  "timeZone": "Europe/Stockholm",`,
  `  "days": [`,
  days.map((entry) => `    ${JSON.stringify(entry)}`).join(",\n"),
  "  ]",
  "}",
  "",
].join("\n");

writeFileSync(OUTPUT, json);
console.log(`Skrev ${days.length} dagar (${FIRST_DATE} till ${LAST_DATE}) till ${OUTPUT.pathname}`);
