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
  renderApp("/reports");
}

describe("Rapporter (skiss)", () => {
  it("visar årets siffror och varför en sammankomst inte räknas", async () => {
    open();

    expect(await screen.findByRole("heading", { level: 1, name: "Rapporter" })).toBeInTheDocument();
    const numbers = within(screen.getByRole("region", { name: "Året i siffror" }));
    // Etiketten (dt) står före sitt värde (dd).
    const value = (label: string) => numbers.getByText(label).nextElementSibling?.textContent;
    expect(value("Genomförda sammankomster")).toBe("8");
    expect(value("Räknas för bidrag")).toBe("4");
    expect(value("Deltagartillfällen som räknas")).toBe("20");
    expect(value("Möten")).toBe("3");
    expect(numbers.getByText("13 medlemmar 7–25 år har deltagit. Bidraget kräver minst 10.")).toBeInTheDocument();

    const football = within(screen.getByRole("row", { name: /19 december 2026/ }));
    expect(football.getByText("Under 60 minuter")).toBeInTheDocument();
  });

  it("säger vad skissen inte räknar med", async () => {
    open();

    expect(await screen.findByText(/tar inte hänsyn till hemkommun, medlemsavgift/)).toBeInTheDocument();
  });

  it("är tom för ett år utan uppgifter", async () => {
    open();

    await userEvent.selectOptions(await screen.findByLabelText("År"), "2025");

    expect(screen.getByText("Det finns inga exempeluppgifter för 2025.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("skapar ingen fil", async () => {
    open();

    await userEvent.click(await screen.findByRole("button", { name: "Skapa PDF" }));

    expect(screen.getByText("Det här är en skiss. Inget sparades.")).toBeInTheDocument();
  });

  it("är bara för Admin", async () => {
    open("DOCUMENTER");

    expect(await screen.findByRole("heading", { name: "Ingen behörighet" })).toBeInTheDocument();
  });
});
