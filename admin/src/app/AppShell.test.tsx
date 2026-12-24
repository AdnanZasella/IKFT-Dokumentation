import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const LOGOUT = endpoint("/api/v1/auth/logout");

async function mainMenu() {
  return within(await screen.findByRole("navigation", { name: "Huvudmeny" }));
}

describe("skalet", () => {
  it("visar Admin navigeringen, vem som är inloggad och markerar sidan man är på", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN", holderName: "Test Testsson" }))));

    renderApp("/");

    const menu = await mainMenu();
    expect(menu.getByRole("link", { name: "Översikt" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Test Testsson")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("visar en Dokumenterare bara det rollen får använda", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER", holderName: "Dina Testdotter" }))));

    renderApp("/");

    const menu = await mainMenu();
    // Skisserna av senare faser är märkta i menyn, så att de inte ser ut som färdiga sidor.
    expect(menu.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Översikt",
      "Sammankomster Skiss",
      "Möten Skiss",
      "Medlemmar",
      "Konto",
    ]);
    expect(screen.getByText("Dokumenterare")).toBeInTheDocument();
  });

  it("har en sida med bara en huvudregion, som skiplänken pekar på", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo())));

    renderApp("/");

    expect(await screen.findByRole("heading", { name: "Översikt" })).toBeInTheDocument();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Hoppa till innehållet" })).toHaveAttribute("href", "#innehall");
  });

  it("fäller ut och fäller ihop menyn på mobil, och fäller ihop den när en sida väljs", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo())));
    renderApp("/");

    const button = await screen.findByRole("button", { name: "Meny" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "huvudmeny");

    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");

    await userEvent.click((await mainMenu()).getByRole("link", { name: "Översikt" }));
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("fäller ihop menyn när användaren byter sida på annat sätt än via menyn", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))));
    const { router } = renderApp("/documenters");

    const button = await screen.findByRole("button", { name: "Meny" });
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("link", { name: "Till Översikt" }));

    expect(router.state.location.pathname).toBe("/");
    expect(screen.getByRole("button", { name: "Meny" })).toHaveAttribute("aria-expanded", "false");
  });

  it("loggar ut och skickar användaren till inloggningen", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.post(LOGOUT, () => new HttpResponse(null, { status: 204 })),
    );
    const { router } = renderApp("/");

    await userEvent.click(await screen.findByRole("button", { name: "Logga ut" }));

    expect(await screen.findByRole("heading", { name: "Inloggning" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
  });

  it("stannar kvar och visar felet när utloggningen misslyckas", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.post(LOGOUT, () => HttpResponse.error()),
    );
    const { router } = renderApp("/");

    await userEvent.click(await screen.findByRole("button", { name: "Logga ut" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });
});
