import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, currentAssignment, endpoint, problem } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const REFRESH = endpoint("/api/v1/auth/refresh");

describe("rollspärren", () => {
  it.each(["/documenters", "/audit-log"])("visar en Dokumenterare en tydlig sida på %s, som är bara för Admin", async (path) => {
    server.use(http.get(ME, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))));

    const { router } = renderApp(path);

    expect(await screen.findByRole("heading", { name: "Ingen behörighet" })).toBeInTheDocument();
    expect(screen.getByText("Din roll har inte tillgång till den här sidan.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Till Översikt" })).toHaveAttribute("href", "/");
    // Skalet finns kvar, så att Dokumenteraren kan navigera vidare eller logga ut.
    expect(screen.getByRole("navigation", { name: "Huvudmeny" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(path);
  });

  it("släpper in Admin", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
      http.get(endpoint("/api/v1/documenter-assignment/current"), () => HttpResponse.json(currentAssignment())),
      http.get(endpoint("/api/v1/members"), () => HttpResponse.json([])),
    );

    renderApp("/documenters");

    expect(await screen.findByRole("heading", { level: 1, name: "Dokumenterare" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Ingen behörighet" })).not.toBeInTheDocument();
  });

  it("skickar en utloggad till inloggningen", async () => {
    server.use(
      http.get(ME, () => problem(401, "Inloggning krävs.")),
      http.post(REFRESH, () => problem(401, "Förnyelsen gäller inte längre.")),
    );

    const { router } = renderApp("/documenters");

    expect(await screen.findByRole("heading", { name: "Inloggning" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
  });
});
