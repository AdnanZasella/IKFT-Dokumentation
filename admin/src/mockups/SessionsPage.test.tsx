import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { Role } from "../app/navigation";
import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

async function open(role: Role = "DOCUMENTER") {
  server.use(http.get(endpoint("/api/v1/auth/me"), () => HttpResponse.json(accountInfo({ role }))));
  const app = renderApp("/sessions");
  await screen.findByRole("heading", { level: 1, name: "Sammankomster" });
  return app;
}

const today = () => within(screen.getByRole("region", { name: "I dag, 21 december 2026" }));
const earlier = () => within(screen.getByRole("region", { name: "Tidigare" }));

describe("Sammankomster (skiss)", () => {
  it.each(["ADMIN", "DOCUMENTER"] as const)("är märkt som skiss och går att öppna som %s", async (role) => {
    await open(role);

    expect(screen.getByText("Skiss, Fas 2: sidan är inte byggd än.")).toBeInTheDocument();
    expect(today().getAllByRole("listitem", { name: /21 december 2026$/ })).toHaveLength(3);
  });

  it("förklarar varför en sammankomst inte räknas för bidrag", async () => {
    await open();

    const football = within(earlier().getByRole("listitem", { name: "Fotboll, 19 december 2026" }));
    expect(football.getByText("Räknas inte")).toBeInTheDocument();
    expect(football.getByText("Under 60 minuter")).toBeInTheDocument();

    const youth = within(earlier().getByRole("listitem", { name: "Ungdomsträff, 16 december 2026" }));
    expect(youth.getByText("Färre än 3 deltagare 7–25 år")).toBeInTheDocument();
    expect(youth.getByText("Ingen ledare angiven")).toBeInTheDocument();

    const homework = within(earlier().getByRole("listitem", { name: "Läxhjälp, 15 december 2026" }));
    expect(homework.getByText("Räknas för bidrag")).toBeInTheDocument();
  });

  it("bedömer bara genomförda sammankomster", async () => {
    await open();

    const cancelled = within(earlier().getByRole("listitem", { name: "Fotboll, 12 december 2026" }));
    expect(cancelled.getByText("Inställd")).toBeInTheDocument();
    // Varken "Räknas för bidrag" eller "Räknas inte".
    expect(cancelled.queryByText(/^Räknas/)).not.toBeInTheDocument();
    const planned = within(today().getByRole("listitem", { name: "Arabiska, 21 december 2026" }));
    expect(planned.queryByText(/^Räknas/)).not.toBeInTheDocument();
  });

  it("filtrerar på verksamhet och status", async () => {
    await open();

    await userEvent.selectOptions(screen.getByLabelText("Verksamhet"), "Fotboll");
    expect(today().getByText("Inga sammankomster matchar.")).toBeInTheDocument();
    expect(earlier().getAllByRole("listitem", { name: /^Fotboll/ })).toHaveLength(3);
    expect(earlier().queryByRole("listitem", { name: /^Läxhjälp/ })).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Status"), "Inställd");
    expect(earlier().getAllByRole("listitem", { name: /^Fotboll/ })).toHaveLength(1);
  });

  it("leder till närvaron för den valda sammankomsten", async () => {
    await open();

    await userEvent.click(today().getByRole("link", { name: "Registrera närvaro för Arabiska" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Registrera närvaro" })).toBeInTheDocument();
    expect(screen.getByLabelText("Sammankomst")).toHaveDisplayValue("Arabiska");
  });
});
