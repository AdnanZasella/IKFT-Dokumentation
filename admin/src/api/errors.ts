import type { ProblemDetail } from "./types";

/**
 * Vilken sorts fel det var, så att texten kan väljas på användarens språk (`useFailureText` i `i18n/language.ts`).
 * `request` är övriga fel i begäran: där finns bara backendens svenska `detail`, om den finns.
 */
export type FailureReason =
  | { kind: "network" }
  | { kind: "server" }
  | { kind: "rateLimited"; waitSeconds?: number }
  | { kind: "unauthorized" }
  | { kind: "request"; hasDetail: boolean };

/** Ett misslyckat anrop, beskrivet så att en sida kan visa det. */
export interface Failure {
  /** Texten för hela formuläret, på svenska. Backendens `detail` när den finns. */
  message: string;
  /** Fel per fält, ur `errors` i svaret (400 med ogiltiga fält). Nyckeln är fältets namn i förfrågan. */
  fields: Record<string, string>;
  reason: FailureReason;
}

/** Ett misslyckande som kastas, till exempel ur en mutation, med beskrivningen kvar. */
export class FailureError extends Error {
  constructor(readonly failure: Failure) {
    super(failure.message);
    this.name = "FailureError";
  }
}

export type Outcome<D> = { ok: true; data: D } | { ok: false; failure: Failure };

const NETWORK_MESSAGE = "Det gick inte att nå servern. Kontrollera anslutningen och försök igen.";
const SERVER_MESSAGE = "Något gick fel hos servern. Försök igen om en stund.";
const FALLBACK_MESSAGE = "Åtgärden kunde inte genomföras.";

/** Så många sekunder ska klienten vänta, ur `Retry-After`, eller `undefined` om huvudet saknas eller är ogiltigt. */
export function retryAfterSeconds(response: Response): number | undefined {
  const value = response.headers.get("Retry-After");
  if (value === null || !/^\d+$/.test(value.trim())) {
    return undefined;
  }
  return Number(value);
}

/** En väntetid i sekunder avrundad uppåt till sekunder, minuter (under 2 timmar) eller timmar. */
export function waitAmount(seconds: number): { value: number; unit: "second" | "minute" | "hour" } {
  if (seconds < 60) {
    return { value: Math.max(1, Math.ceil(seconds)), unit: "second" };
  }
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 120) {
    return { value: minutes, unit: "minute" };
  }
  return { value: Math.ceil(minutes / 60), unit: "hour" };
}

/** En väntetid i sekunder som text: "30 sekunder", "1 minut", "15 minuter", "3 timmar". Avrundas uppåt. */
export function formatWait(seconds: number): string {
  const { value, unit } = waitAmount(seconds);
  const words = { second: ["sekund", "sekunder"], minute: ["minut", "minuter"], hour: ["timme", "timmar"] }[unit];
  return `${String(value)} ${value === 1 ? words[0] : words[1]}`;
}

/** En kropp som liknar ett felsvar. Svar från en proxy eller felsida kan ha vilken form som helst. */
function isProblem(body: unknown): body is ProblemDetail {
  return typeof body === "object" && body !== null && !Array.isArray(body);
}

/** Fälten i `errors`, och bara de poster som har en `field` och ett `message` som är text. */
function fieldErrors(problem: ProblemDetail | undefined): { field: string; message: string }[] {
  const errors: unknown = problem?.errors;
  if (!Array.isArray(errors)) {
    return [];
  }
  return (errors as unknown[]).filter(
    (error): error is { field: string; message: string } =>
      typeof error === "object" &&
      error !== null &&
      "field" in error &&
      typeof error.field === "string" &&
      "message" in error &&
      typeof error.message === "string",
  );
}

/**
 * Gör ett felsvar från backenden till något en sida kan visa. Backendens `detail` är skriven för användaren
 * på svenska för fel i begäran (4xx), så den visas som den är. Serverfel (5xx) visar en egen text, eftersom
 * det som står i dem inte hjälper användaren.
 */
export function describeFailure(response: Response, body: unknown): Failure {
  const problem = isProblem(body) ? body : undefined;
  const fields: Record<string, string> = {};
  for (const error of fieldErrors(problem)) {
    fields[error.field] ??= error.message;
  }

  if (response.status === 429) {
    const wait = retryAfterSeconds(response);
    return {
      message:
        wait === undefined
          ? "För många misslyckade försök. Försök igen senare."
          : `För många misslyckade försök. Försök igen om ${formatWait(wait)}.`,
      fields,
      reason: { kind: "rateLimited", waitSeconds: wait },
    };
  }
  if (response.status >= 500) {
    return { message: SERVER_MESSAGE, fields, reason: { kind: "server" } };
  }
  const detail = problem?.detail;
  return {
    message: detail ?? FALLBACK_MESSAGE,
    fields,
    reason: response.status === 401 ? { kind: "unauthorized" } : { kind: "request", hasDetail: detail !== undefined },
  };
}

export function networkFailure(): Failure {
  return { message: NETWORK_MESSAGE, fields: {}, reason: { kind: "network" } };
}

/**
 * Kör ett anrop och ger svaret, eller kastar ett `FailureError` som sidan kan visa på valt språk. För TanStack Query,
 * där ett fel ska kastas.
 */
export async function callOrThrow<D>(
  request: () => Promise<{ data?: D; error?: unknown; response: Response }>,
): Promise<D> {
  const result = await outcome(request);
  if (!result.ok) {
    throw new FailureError(result.failure);
  }
  return result.data as D;
}

/**
 * Kör ett anrop mot API-klienten och ger antingen svaret eller ett misslyckande som går att visa. Ett
 * nätverksfel (klienten kastar) blir också ett misslyckande, så att en sida inte behöver fånga det själv.
 */
export async function outcome<D>(
  call: () => Promise<{ data?: D; error?: unknown; response: Response }>,
): Promise<Outcome<D | undefined>> {
  try {
    const { data, error, response } = await call();
    if (response.ok) {
      return { ok: true, data };
    }
    return { ok: false, failure: describeFailure(response, error) };
  } catch {
    return { ok: false, failure: networkFailure() };
  }
}
