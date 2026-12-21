import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, auditEntry, endpoint, memberDetails, setCsrfCookie } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";
import type { MemberDetails, MemberRequest, MemberRoleRequest } from "./memberApi";

const ME = endpoint("/api/v1/auth/me");
const MEMBER = endpoint("/api/v1/members/{id}");
const ROLES = endpoint("/api/v1/members/{id}/roles");
const FEE = endpoint("/api/v1/members/{id}/fifs-fees/{year}");
const AUDIT = endpoint("/api/v1/audit-log");

/** Admin och en medlem som backenden svarar med. `current` kan bytas när en ändring har gjorts. */
function setup(start: MemberDetails, log = [auditEntry()]) {
  setCsrfCookie("csrf-token");
  let current = start;
  server.use(
    http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
    http.get(MEMBER, () => HttpResponse.json(current)),
    http.get(AUDIT, () => HttpResponse.json(log)),
  );
  return {
    change: (next: MemberDetails) => {
      current = next;
    },
  };
}

describe("en medlems sida", () => {
  it("visar uppgifter, roller, avgifter och ändringsloggen", async () => {
    setup(
      memberDetails({
        roles: [{ id: "r1", title: "Kassör", startDate: "2026-01-01", endDate: null }],
        fifsFees: [{ year: 2026, paidOn: "2026-02-03" }],
      }),
      [
        auditEntry({
          action: "UPDATED",
          changes: [
            { field: "homeMunicipality", before: "Vänersborg", after: "Trollhättan" },
            { field: "firstName", before: null, after: null },
            { field: "status", before: "INACTIVE", after: "ACTIVE" },
          ],
        }),
      ],
    );

    renderApp("/members/11111111-1111-1111-1111-111111111111");

    expect(await screen.findByRole("heading", { level: 1, name: "Berit Exempelsson" })).toBeInTheDocument();
    const uppgifter = within(screen.getByRole("region", { name: "Uppgifter" }));
    expect(uppgifter.getByText("12 april 1980")).toBeInTheDocument();
    expect(uppgifter.getByText("Äldre")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Föreningsroller" })).getByText("Kassör")).toBeInTheDocument();
    expect(screen.getByText("2026: betald 3 februari 2026")).toBeInTheDocument();

    const logg = within(screen.getByRole("region", { name: "Ändringslogg" }));
    expect(await logg.findByText("Ändrad")).toBeInTheDocument();
    expect(logg.getByText("av Test Testsson")).toBeInTheDocument();
    expect(logg.getByText("Hemkommun: från Vänersborg till Trollhättan")).toBeInTheDocument();
    expect(logg.getByText("Förnamn ändrades")).toBeInTheDocument();
    expect(logg.getByText("Status: från Inaktiv till Aktiv")).toBeInTheDocument();
    // Tiden visas i svensk tid, oavsett datorns tidszon (testerna körs i New York).
    expect(logg.getByText("21 december 2026 kl. 14:05")).toBeInTheDocument();
  });

  it("inaktiverar i två steg", async () => {
    const aktiv = memberDetails();
    const { change } = setup(aktiv);
    let raderad = 0;
    server.use(
      http.delete(MEMBER, () => {
        raderad++;
        change({ ...aktiv, status: "INACTIVE" });
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderApp(`/members/${aktiv.id}`);

    await userEvent.click(await screen.findByRole("button", { name: "Inaktivera" }));
    expect(screen.getByText(/raderas inte och kan aktiveras igen/)).toBeInTheDocument();
    expect(raderad).toBe(0);

    await userEvent.click(screen.getByRole("button", { name: "Ja, inaktivera" }));

    expect(await screen.findByRole("button", { name: "Aktivera" })).toBeInTheDocument();
    expect(raderad).toBe(1);
  });

  it("aktiverar igen med samma uppgifter och status ACTIVE", async () => {
    const inaktiv = memberDetails({ status: "INACTIVE" });
    let skickat: MemberRequest | undefined;
    const { change } = setup(inaktiv);
    server.use(
      http.put(MEMBER, async ({ request }) => {
        skickat = (await request.json()) as MemberRequest;
        change({ ...inaktiv, status: "ACTIVE" });
        return HttpResponse.json({ ...inaktiv, status: "ACTIVE" });
      }),
    );
    renderApp(`/members/${inaktiv.id}`);

    await userEvent.click(await screen.findByRole("button", { name: "Aktivera" }));

    expect(await screen.findByRole("button", { name: "Inaktivera" })).toBeInTheDocument();
    expect(skickat).toMatchObject({ firstName: "Berit", birthDate: "1980-04-12", status: "ACTIVE" });
  });

  it("lägger till en roll och markerar avgiften för ett år", async () => {
    const medlem = memberDetails();
    setup(medlem);
    let roll: MemberRoleRequest | undefined;
    let avgiftsar: string | undefined;
    server.use(
      http.post(ROLES, async ({ request }) => {
        roll = (await request.json()) as MemberRoleRequest;
        return HttpResponse.json({ id: "r2", ...roll, endDate: null }, { status: 201 });
      }),
      http.put(FEE, ({ params }) => {
        avgiftsar = String(params.year);
        return HttpResponse.json({ year: 2025, paidOn: "2026-12-21" });
      }),
    );
    renderApp(`/members/${medlem.id}`);

    const roller = within(await screen.findByRole("region", { name: "Föreningsroller" }));
    await userEvent.type(roller.getByLabelText("Roll"), "Revisor");
    await userEvent.type(roller.getByLabelText("Från och med"), "2027-01-01");
    await userEvent.click(roller.getByRole("button", { name: "Lägg till roll" }));

    const avgift = within(screen.getByRole("region", { name: "Moskéavgift via FIFS" }));
    await userEvent.clear(avgift.getByLabelText("År"));
    await userEvent.type(avgift.getByLabelText("År"), "2025");
    await userEvent.click(avgift.getByRole("button", { name: "Markera som betald" }));

    await waitFor(() => {
      expect(roll).toEqual({ title: "Revisor", startDate: "2027-01-01" });
      expect(avgiftsar).toBe("2025");
    });
  });
});
