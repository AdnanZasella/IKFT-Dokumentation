/**
 * Svensk lokal tid. Bönetiderna gäller alltid i Europe/Stockholm (docs/02-hemsida.md), oavsett vilken tidszon
 * besökarens dator har. Funktionerna använder bara `Intl`, så de fungerar likadant i webbläsaren, i Node och i testerna.
 *
 * Filen importerar inget, så att skriptet som skapar exempeldatan kan använda den direkt med Node.
 */
export const TIME_ZONE = "Europe/Stockholm";

/** En tidpunkt som datum och klockslag i svensk tid. */
export interface StockholmTime {
  /** `YYYY-MM-DD` */
  date: string;
  /** Minuter sedan midnatt, 0–1439. */
  minutes: number;
}

const partsFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const offsetFormat = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, timeZoneName: "longOffset" });

export function stockholmTime(instant: Date): StockholmTime {
  const parts = Object.fromEntries(partsFormat.formatToParts(instant).map((part) => [part.type, part.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/** Svensk tids avstånd från UTC vid tidpunkten, i minuter: 60 på vintern och 120 på sommaren. */
export function stockholmOffsetMinutes(instant: Date): number {
  const name = offsetFormat.formatToParts(instant).find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  if (!match) {
    return 0;
  }
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

/** Klockslaget `HH:mm` som minuter sedan midnatt: `"06:31"` ger 391. */
export function toMinutes(time: string): number {
  const [hours = "", minutes = ""] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

/** Minuter sedan midnatt som `HH:mm`: 391 ger `"06:31"`. */
export function toTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/**
 * Tidpunkten för ett datum och klockslag i svensk tid. Rätt även dagarna då sommartid börjar och slutar, så länge
 * klockslaget inte ligger i timmen som hoppas över eller upprepas (02–03 på natten). Där ligger inga bönetider.
 */
export function stockholmInstant(date: string, time: string): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  const asIfUtc = Date.UTC(year, month - 1, day) + toMinutes(time) * 60_000;
  // Gissa med avståndet vid samma klockslag i UTC, och rätta en gång om gissningen hamnade på andra sidan ett byte.
  const firstGuess = asIfUtc - stockholmOffsetMinutes(new Date(asIfUtc)) * 60_000;
  return new Date(asIfUtc - stockholmOffsetMinutes(new Date(firstGuess)) * 60_000);
}

/** Datumet dagen efter: `"2026-12-31"` ger `"2027-01-01"`. Räknar i UTC, så tidszonen påverkar inte. */
export function nextDate(date: string): string {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}
