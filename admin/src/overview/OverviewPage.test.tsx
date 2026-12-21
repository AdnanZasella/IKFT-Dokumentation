import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, currentAssignment, endpoint, problem } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const CURRENT = endpoint("/api/v1/documenter-assignment/current");

const REMINDER_TEXT = /Nästa års dokumenterare är inte utsedd/;

async function activeDocumenter() {
  return within(await screen.findByRole("region", { name: "Aktiv dokumenterare" }));
}

describe("Översikt", () => {
  it("visar ordinarie dokumenterare med namn och sista dag", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.get(CURRENT, () =>
        HttpResponse.json(
          currentAssignment({ assigned: true, memberName: "Berit Exempelsson", type: "ORDINARY", endDate: "2026-12-31" }),
        ),
      ),
    );

    renderApp("/");

    const region = await activeDocumenter();
    expect(await region.findByText("Berit Exempelsson")).toBeInTheDocument();
    expect(region.getByText("Ordinarie")).toBeInTheDocument();
    expect(region.getByText("31 december 2026")).toBeInTheDocument();
  });

  it("visar att uppdraget är tillfälligt", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))),
      http.get(CURRENT, () =>
        HttpResponse.json(
          currentAssignment({ assigned: true, memberName: "Cemal Provsson", type: "TEMPORARY", endDate: "2027-01-15" }),
        ),
      ),
    );

    renderApp("/");

    const region = await activeDocumenter();
    expect(await region.findByText("Tillfällig")).toBeInTheDocument();
    expect(region.getByText("15 januari 2027")).toBeInTheDocument();
  });

  it("säger när ingen dokumenterare är utsedd", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo())));

    renderApp("/");

    const region = await activeDocumenter();
    expect(await region.findByText("Ingen dokumenterare är utsedd just nu.")).toBeInTheDocument();
  });

  it("påminner Admin när nästa års dokumenterare inte är utsedd", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.get(CURRENT, () => HttpResponse.json(currentAssignment({ nextYearAssigned: false, reminder: true }))),
    );

    renderApp("/");

    expect(await screen.findByText(REMINDER_TEXT)).toBeInTheDocument();
  });

  it("påminner inte när backenden säger att det inte behövs", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.get(CURRENT, () => HttpResponse.json(currentAssignment({ nextYearAssigned: true, reminder: false }))),
    );

    renderApp("/");

    await activeDocumenter();
    expect(await screen.findByText("Ingen dokumenterare är utsedd just nu.")).toBeInTheDocument();
    expect(screen.queryByText(REMINDER_TEXT)).not.toBeInTheDocument();
  });

  it("visar aldrig påminnelsen för en Dokumenterare, som inte får fälten", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))),
      http.get(CURRENT, () =>
        HttpResponse.json(
          currentAssignment({ assigned: true, memberName: "Dina Testdotter", type: "ORDINARY", endDate: "2026-12-31" }),
        ),
      ),
    );

    renderApp("/");

    expect(await screen.findByText("Dina Testdotter")).toBeInTheDocument();
    expect(screen.queryByText(REMINDER_TEXT)).not.toBeInTheDocument();
  });

  it("visar ett fel och hämtar på nytt när användaren försöker igen", async () => {
    let anrop = 0;
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.get(CURRENT, () =>
        ++anrop === 1
          ? problem(500, "Ett oväntat fel inträffade.")
          : HttpResponse.json(currentAssignment({ assigned: true, memberName: "Berit Exempelsson", type: "ORDINARY", endDate: "2026-12-31" })),
      ),
    );

    renderApp("/");

    expect(await screen.findByRole("alert")).toHaveTextContent("Det gick inte att hämta dokumenteraren");
    await userEvent.click(screen.getByRole("button", { name: "Försök igen" }));
    expect(await screen.findByText("Berit Exempelsson")).toBeInTheDocument();
  });
});
