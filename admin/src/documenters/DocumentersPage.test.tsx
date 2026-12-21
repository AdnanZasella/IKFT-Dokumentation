import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { CurrentAssignment } from "../overview/useCurrentAssignment";
import {
  accountInfo,
  currentAssignment,
  endpoint,
  memberAdminItem,
  problem,
  setCsrfCookie,
} from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const CURRENT = endpoint("/api/v1/documenter-assignment/current");
const MEMBERS = endpoint("/api/v1/members");
const APPOINT = endpoint("/api/v1/documenter-assignment");
const TEMPORARY = endpoint("/api/v1/documenter-assignment/temporary");

const DINA = memberAdminItem({ id: "66666666-6666-6666-6666-666666666666", firstName: "Dina", lastName: "Testdotter" });
const INAKTIV = memberAdminItem({
  id: "77777777-7777-7777-7777-777777777777",
  firstName: "Hassan",
  lastName: "Provsson",
  status: "INACTIVE",
});

const ORDINARIE = currentAssignment({
  assigned: true,
  memberName: "Cemal Provsson",
  type: "ORDINARY",
  endDate: "2026-12-31",
  nextYearAssigned: false,
  reminder: true,
});

/** Admin, medlemmarna och dagens uppdrag. `setCurrent` byter vad backenden svarar efter en ändring. */
function setup(start: CurrentAssignment) {
  setCsrfCookie("csrf-token");
  let current = start;
  server.use(
    http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
    http.get(CURRENT, () => HttpResponse.json(current)),
    http.get(MEMBERS, () => HttpResponse.json([DINA, INAKTIV])),
  );
  return {
    setCurrent: (next: CurrentAssignment) => {
      current = next;
    },
  };
}

describe("Dokumenterare", () => {
  it("visar dagens dokumenterare och påminnelsen om nästa år", async () => {
    setup(ORDINARIE);

    renderApp("/documenters");

    const idag = within(await screen.findByRole("region", { name: "Aktiv dokumenterare i dag" }));
    expect(await idag.findByText("Cemal Provsson")).toBeInTheDocument();
    expect(idag.getByText("Ordinarie uppdrag · till och med 31 december 2026")).toBeInTheDocument();
    expect(idag.getByText("Inget tillfälligt uppdrag")).toBeInTheDocument();
    expect(screen.getByText("Ingen ordinarie dokumenterare är utsedd för nästa år.")).toBeInTheDocument();
  });

  it("utser ordinarie dokumenterare bland de aktiva medlemmarna", async () => {
    setup(ORDINARIE);
    let skickat: unknown;
    server.use(
      http.post(APPOINT, async ({ request }) => {
        skickat = await request.json();
        return HttpResponse.json(
          {
            id: "a1",
            memberId: DINA.id,
            memberName: "Dina Testdotter",
            type: "ORDINARY",
            startDate: "2027-01-01",
            endDate: "2027-12-31",
          },
          { status: 201 },
        );
      }),
    );
    renderApp("/documenters");

    const ordinarie = within(await screen.findByRole("region", { name: "Utse ordinarie dokumenterare" }));
    const medlem = ordinarie.getByLabelText("Medlem");
    await within(medlem).findByRole("option", { name: "Dina Testdotter" });
    expect(within(medlem).queryByRole("option", { name: "Hassan Provsson" })).not.toBeInTheDocument();

    await userEvent.selectOptions(medlem, DINA.id);
    await userEvent.type(ordinarie.getByLabelText("Startdatum"), "2027-01-01");
    await userEvent.click(ordinarie.getByRole("button", { name: "Utse ordinarie" }));

    expect(await ordinarie.findByRole("status")).toHaveTextContent(
      "Dina Testdotter är utsedd: ordinarie, 1 januari 2027 – 31 december 2027.",
    );
    expect(skickat).toEqual({ memberId: DINA.id, startDate: "2027-01-01" });
  });

  it("visar backendens text när ett tillfälligt uppdrag redan pågår", async () => {
    setup(ORDINARIE);
    server.use(
      http.post(TEMPORARY, () => problem(409, "Ett tillfälligt uppdrag pågår redan. Avsluta det först.")),
    );
    renderApp("/documenters");

    const tillfallig = within(await screen.findByRole("region", { name: "Tillfällig dokumenterare" }));
    const medlem = tillfallig.getByLabelText("Medlem");
    await within(medlem).findByRole("option", { name: "Dina Testdotter" });
    await userEvent.selectOptions(medlem, DINA.id);
    await userEvent.type(tillfallig.getByLabelText("Slutdatum"), "2027-01-15");
    await userEvent.click(tillfallig.getByRole("button", { name: "Utse tillfällig" }));

    expect(await tillfallig.findByRole("alert")).toHaveTextContent("Ett tillfälligt uppdrag pågår redan.");
  });

  it("avslutar ett tillfälligt uppdrag i två steg och visar den ordinarie igen", async () => {
    const { setCurrent } = setup(
      currentAssignment({ assigned: true, memberName: "Dina Testdotter", type: "TEMPORARY", endDate: "2027-01-15" }),
    );
    let avslutat = 0;
    server.use(
      http.delete(TEMPORARY, () => {
        avslutat++;
        setCurrent(ORDINARIE);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderApp("/documenters");

    // "uppdrag" är neutrum, så typen böjs: Tillfälligt, inte Tillfällig.
    expect(await screen.findByText("Tillfälligt uppdrag · till och med 15 januari 2027")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Avsluta tillfälligt uppdrag" }));
    expect(screen.getByText(/Rollen går tillbaka till den ordinarie dokumenteraren/)).toBeInTheDocument();
    expect(avslutat).toBe(0);

    await userEvent.click(screen.getByRole("button", { name: "Ja, avsluta" }));

    const idag = within(screen.getByRole("region", { name: "Aktiv dokumenterare i dag" }));
    expect(await idag.findByText("Cemal Provsson")).toBeInTheDocument();
    expect(avslutat).toBe(1);
  });

  it("visas i menyn för Admin", async () => {
    setup(ORDINARIE);

    renderApp("/");

    const meny = within(await screen.findByRole("navigation", { name: "Huvudmeny" }));
    expect(meny.getByRole("link", { name: "Dokumenterare" })).toHaveAttribute("href", "/documenters");
  });
});
