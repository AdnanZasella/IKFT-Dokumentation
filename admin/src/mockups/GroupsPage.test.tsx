import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { Role } from "../app/navigation";
import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

function open(role: Role = "ADMIN") {
  server.use(http.get(endpoint("/api/v1/auth/me"), () => HttpResponse.json(accountInfo({ role }))));
  renderApp("/groups");
}

const row = (name: string) => within(screen.getByRole("row", { name: new RegExp(`^${name}`) }));

describe("Verksamheter (skiss)", () => {
  it("visar schema, ledare och kategori, och om verksamheten räknas för bidrag", async () => {
    open();

    expect(await screen.findByRole("heading", { level: 1, name: "Verksamheter" })).toBeInTheDocument();
    expect(screen.getByText("Skiss, Fas 2: sidan är inte byggd än.")).toBeInTheDocument();
    expect(row("Ungdomsträff").getByText("Onsdag 17:30–19:00")).toBeInTheDocument();
    expect(row("Ungdomsträff").getByText("Barn och ungdom")).toBeInTheDocument();
    expect(row("Ungdomsträff").getByText("Kan räknas")).toBeInTheDocument();
    expect(row("Koranläsning").getByText("Räknas inte")).toBeInTheDocument();
    // Kategorin Utbildning räknas, men inte när ett studieförbund redan ger bidrag.
    expect(row("Arabiska").getByText("Studieförbund")).toBeInTheDocument();
    expect(row("Arabiska").getByText("Räknas inte")).toBeInTheDocument();
  });

  it("slår av och på vad som visas på hemsidan", async () => {
    open();
    const football = await screen.findByRole("checkbox", { name: "Visa Fotboll på hemsidan" });
    expect(screen.getByText("4 av 5 visas på hemsidan.")).toBeInTheDocument();
    expect(football).not.toBeChecked();

    await userEvent.click(football);

    expect(football).toBeChecked();
    expect(screen.getByText("5 av 5 visas på hemsidan.")).toBeInTheDocument();

    await userEvent.click(football);

    expect(screen.getByText("4 av 5 visas på hemsidan.")).toBeInTheDocument();
  });

  it("är bara för Admin", async () => {
    open("DOCUMENTER");

    expect(await screen.findByRole("heading", { name: "Ingen behörighet" })).toBeInTheDocument();
  });
});
