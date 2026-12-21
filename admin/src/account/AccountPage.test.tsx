import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, endpoint, problem, setCsrfCookie } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const CHANGE = endpoint("/api/v1/auth/change-password");
const LOGOUT = endpoint("/api/v1/auth/logout");

async function passwordCard() {
  return within(await screen.findByRole("region", { name: "Byt lösenord" }));
}

describe("Konto", () => {
  it("visar vem som är inloggad och rollen", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN", holderName: "Berit Exempelsson" }))));

    renderApp("/account");

    const vem = within(await screen.findByRole("region", { name: "Inloggad som" }));
    expect(vem.getByText("Berit Exempelsson")).toBeInTheDocument();
    expect(vem.getByText("Admin")).toBeInTheDocument();
    expect(screen.queryByText(/Kontot Dokumenterare följer uppdraget/)).not.toBeInTheDocument();
  });

  it("förklarar för en Dokumenterare att kontot följer uppdraget", async () => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER", holderName: "Dina Testdotter" }))));

    renderApp("/account");

    expect(await screen.findByText(/Kontot Dokumenterare följer uppdraget/)).toBeInTheDocument();
  });

  it("byter lösenord, bekräftar och tömmer fälten", async () => {
    setCsrfCookie("csrf-token");
    let skickat: unknown;
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.post(CHANGE, async ({ request }) => {
        skickat = await request.json();
        return HttpResponse.json(accountInfo());
      }),
    );
    renderApp("/account");

    const kort = await passwordCard();
    await userEvent.type(kort.getByLabelText("Nuvarande lösenord"), "ett-gammalt-losenord");
    await userEvent.type(kort.getByLabelText("Nytt lösenord"), "ett-nytt-losenord-123");
    await userEvent.type(kort.getByLabelText("Upprepa nytt lösenord"), "ett-nytt-losenord-123");
    await userEvent.click(kort.getByRole("button", { name: "Byt lösenord" }));

    expect(await kort.findByRole("status")).toHaveTextContent("Lösenordet är bytt.");
    expect(skickat).toEqual({ currentPassword: "ett-gammalt-losenord", newPassword: "ett-nytt-losenord-123" });
    expect(kort.getByLabelText("Nuvarande lösenord")).toHaveValue("");
    expect(kort.getByLabelText("Nytt lösenord")).toHaveValue("");
  });

  it("visar backendens fel vid fältet och bekräftar inget", async () => {
    setCsrfCookie("csrf-token");
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.post(CHANGE, () =>
        problem(400, "Begäran innehåller ogiltiga fält.", {
          errors: [{ field: "currentPassword", message: "Fel nuvarande lösenord." }],
        }),
      ),
    );
    renderApp("/account");

    const kort = await passwordCard();
    await userEvent.type(kort.getByLabelText("Nuvarande lösenord"), "fel-losenord");
    await userEvent.type(kort.getByLabelText("Nytt lösenord"), "ett-nytt-losenord-123");
    await userEvent.type(kort.getByLabelText("Upprepa nytt lösenord"), "ett-nytt-losenord-123");
    await userEvent.click(kort.getByRole("button", { name: "Byt lösenord" }));

    expect(await kort.findByText("Fel nuvarande lösenord.")).toBeInTheDocument();
    expect(kort.queryByRole("status")).not.toBeInTheDocument();
  });

  it("loggar ut och skickar användaren till inloggningen", async () => {
    setCsrfCookie("csrf-token");
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.post(LOGOUT, () => new HttpResponse(null, { status: 204 })),
    );
    const { router } = renderApp("/account");

    const kort = within(await screen.findByRole("region", { name: "Logga ut" }));
    await userEvent.click(kort.getByRole("button", { name: "Logga ut" }));

    expect(await screen.findByRole("heading", { name: "Inloggning" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
  });
});
