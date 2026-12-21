import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, endpoint, memberAdminItem, problem } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const MEMBERS = endpoint("/api/v1/members");

const BERIT = memberAdminItem();
const CEMAL = memberAdminItem({
  id: "33333333-3333-3333-3333-333333333333",
  firstName: "Cemal",
  lastName: "Provsson",
  homeMunicipality: "Vänersborg",
  ageGroup: "YOUTH",
});
const HASSAN = memberAdminItem({
  id: "44444444-4444-4444-4444-444444444444",
  firstName: "Hassan",
  lastName: "Provsson",
  status: "INACTIVE",
});

async function rows() {
  const table = await screen.findByRole("table");
  return within(table)
    .getAllByRole("rowheader")
    .map((cell) => cell.textContent);
}

describe("Medlemmar som Admin", () => {
  it("visar aktiva medlemmar i bokstavsordning, med länk till varje medlem", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
      http.get(MEMBERS, () => HttpResponse.json([CEMAL, HASSAN, BERIT])),
    );

    renderApp("/members");

    expect(await rows()).toEqual(["Berit Exempelsson", "Cemal Provsson"]);
    expect(screen.getByText(/2 aktiva · 1 inaktiva/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Berit Exempelsson" })).toHaveAttribute("href", `/members/${BERIT.id}`);
    expect(screen.getByRole("link", { name: "Lägg till medlem" })).toHaveAttribute("href", "/members/new");
  });

  it("filtrerar på status, åldersgrupp och sökord", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
      http.get(MEMBERS, () => HttpResponse.json([CEMAL, HASSAN, BERIT])),
    );
    renderApp("/members");
    await rows();

    await userEvent.selectOptions(screen.getByLabelText("Status"), "INACTIVE");
    expect(await rows()).toEqual(["Hassan Provsson"]);

    await userEvent.selectOptions(screen.getByLabelText("Status"), "ALL");
    await userEvent.selectOptions(screen.getByLabelText("Åldersgrupp"), "YOUTH");
    expect(await rows()).toEqual(["Cemal Provsson"]);

    await userEvent.selectOptions(screen.getByLabelText("Åldersgrupp"), "");
    await userEvent.type(screen.getByLabelText("Sök"), "vänersborg");
    expect(await rows()).toEqual(["Cemal Provsson"]);
    expect(screen.getByText("Visar 1 av 3.")).toBeInTheDocument();
  });

  it("visar ett fel och hämtar på nytt när användaren försöker igen", async () => {
    let anrop = 0;
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
      http.get(MEMBERS, () => (++anrop === 1 ? problem(500, "Fel.") : HttpResponse.json([BERIT]))),
    );
    renderApp("/members");

    expect(await screen.findByRole("alert")).toHaveTextContent("Det gick inte att hämta medlemmarna");
    await userEvent.click(screen.getByRole("button", { name: "Försök igen" }));

    expect(await rows()).toEqual(["Berit Exempelsson"]);
  });
});

describe("Medlemmar som Dokumenterare", () => {
  it("visar bara namn och åldersgrupp, utan länkar och utan att kunna lägga till", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))),
      // Backenden ger en Dokumenterare bara aktiva medlemmar, med namn och åldersgrupp.
      http.get(MEMBERS, () =>
        HttpResponse.json([{ id: BERIT.id, firstName: "Berit", lastName: "Exempelsson", ageGroup: "OLDER" }]),
      ),
    );

    renderApp("/members");

    expect(await rows()).toEqual(["Berit Exempelsson"]);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Namn",
      "Åldersgrupp",
    ]);
    expect(within(table).queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Lägg till medlem" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Status")).not.toBeInTheDocument();
  });

  it("får sidan Ingen behörighet på en medlems sida, som bara är för Admin", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))));

    renderApp(`/members/${BERIT.id}`);

    expect(await screen.findByRole("heading", { name: "Ingen behörighet" })).toBeInTheDocument();
  });
});
