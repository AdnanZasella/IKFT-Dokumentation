import { HttpResponse } from "msw";

import { CSRF_COOKIE } from "../api/csrf";
import type { paths } from "../api/schema";
import type { AccountInfo, ProblemDetail } from "../api/types";
import type { AuditEntry, MemberAdminListItem, MemberDetails } from "../members/memberApi";
import type { CurrentAssignment } from "../overview/useCurrentAssignment";

/**
 * Adressen till en endpoint i MSW-form. Parametern är en adress ur kontraktet (`paths`), så en mock för en endpoint
 * som inte finns, eller har bytt namn, fäller typkontrollen. `{id}` blir `:id`.
 */
export function endpoint(path: keyof paths): string {
  return path.replace(/\{(\w+)\}/g, ":$1");
}

/** Ett konto som svar på `GET /auth/me`. Kroppen är typad efter kontraktet. */
export function accountInfo(overrides: Partial<AccountInfo> = {}): AccountInfo {
  return { role: "ADMIN", holderName: "Test Testsson", mustChangePassword: false, ...overrides };
}

/** Svaret på `GET /documenter-assignment/current`. Som standard är ingen utsedd. Typad efter kontraktet. */
export function currentAssignment(overrides: Partial<CurrentAssignment> = {}): CurrentAssignment {
  return { assigned: false, ...overrides };
}

/** En rad i `GET /members` som Admin får den. Påhittad person. Typad efter kontraktet. */
export function memberAdminItem(overrides: Partial<MemberAdminListItem> = {}): MemberAdminListItem {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    firstName: "Berit",
    lastName: "Exempelsson",
    birthDate: "1980-04-12",
    ageGroup: "OLDER",
    homeMunicipality: "Trollhättan",
    status: "ACTIVE",
    ...overrides,
  };
}

/** Svaret på `GET /members/{id}`. Påhittad person. Typad efter kontraktet. */
export function memberDetails(overrides: Partial<MemberDetails> = {}): MemberDetails {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    firstName: "Berit",
    lastName: "Exempelsson",
    birthDate: "1980-04-12",
    ageGroup: "OLDER",
    homeMunicipality: "Trollhättan",
    address: null,
    memberSince: "2020-01-15",
    guardianConsent: false,
    status: "ACTIVE",
    roles: [],
    fifsFees: [],
    ...overrides,
  };
}

/** En post i `GET /audit-log`. Typad efter kontraktet. */
export function auditEntry(overrides: Partial<AuditEntry> = {}): AuditEntry {
  return {
    id: "22222222-2222-2222-2222-222222222222",
    entityType: "MEMBER",
    entityId: "11111111-1111-1111-1111-111111111111",
    action: "CREATED",
    createdAt: "2026-12-21T13:05:00Z",
    accountRole: "ADMIN",
    holderName: "Test Testsson",
    changes: [],
    ...overrides,
  };
}

const TITLES: Record<number, string> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
};

/** Ett felsvar i samma form som backenden (RFC 9457). Kroppen är typad efter kontraktet. */
export function problem(
  status: number,
  detail: string,
  extra: Partial<ProblemDetail> = {},
  headers: Record<string, string> = {},
) {
  const body: ProblemDetail = { type: "about:blank", title: TITLES[status] ?? "Error", status, detail, ...extra };
  return HttpResponse.json(body, { status, headers: { "Content-Type": "application/problem+json", ...headers } });
}

/** Så svarar backenden under en spärr: 429 med `Retry-After` i sekunder. */
export function tooManyRequests(retryAfterSeconds: number) {
  return problem(
    429,
    "För många inloggningsförsök. Försök igen senare.",
    {},
    { "Retry-After": String(retryAfterSeconds) },
  );
}

/** Så svarar backenden när lösenordet måste bytas. */
export function passwordChangeRequired() {
  return problem(403, "Lösenordet måste bytas.", { mustChangePassword: true });
}

/** Backenden sätter CSRF-cookien i svaret på det första anropet. I testerna sätter vi den för hand. */
export function setCsrfCookie(token: string) {
  document.cookie = `${CSRF_COOKIE}=${token}; Secure; Path=/`;
}

export function clearCsrfCookie() {
  document.cookie = `${CSRF_COOKIE}=; Max-Age=0; Secure; Path=/`;
}
