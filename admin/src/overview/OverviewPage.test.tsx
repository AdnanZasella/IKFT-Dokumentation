import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, currentAssignment, endpoint, problem, setCsrfCookie } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";
import { CURRENT_ASSIGNMENT_KEY } from "./useCurrentAssignment";

const ME = endpoint("/api/v1/auth/me");
const REFRESH = endpoint("/api/v1/auth/refresh");
const LOGIN = endpoint("/api/v1/auth/login");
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
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo())),
      http.get(CURRENT, () => HttpResponse.json(currentAssignment({ assigned: false }))),
    );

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
    expect(screen.getByRole("link", { name: "Utse nu" })).toHaveAttribute("href", "/documenters");
  });

  it("hälsar den inloggade med förnamnet", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ holderName: "Berit Anna Exempelsson" }))),
      http.get(CURRENT, () => HttpResponse.json(currentAssignment())),
    );

    renderApp("/");

    expect(await screen.findByText("Välkommen tillbaka, Berit")).toBeInTheDocument();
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
    expect(screen.queryByRole("link", { name: "Utse nu" })).not.toBeInTheDocument();
  });

  // Frontenden läser inte rollen: backenden skickar fälten bara till Admin, och utan dem visas ingen påminnelse.
  it("visar ingen påminnelse när svaret saknar fälten, som för en Dokumenterare", async () => {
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

describe("när användaren byts i samma webbläsare", () => {
  it("tar bort Admins svar ur cachen när sessionen går ut", async () => {
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
      http.get(CURRENT, () => HttpResponse.json(currentAssignment({ reminder: true }))),
    );
    const { services, router } = renderApp("/");
    expect(await screen.findByText(REMINDER_TEXT)).toBeInTheDocument();

    // Ett senare anrop får 401 och förnyelsen avslås: sessionen är slut.
    server.use(
      http.get(endpoint("/api/v1/members"), () => problem(401, "Inloggning krävs.")),
      http.post(REFRESH, () => problem(401, "Förnyelsen gäller inte längre.")),
    );
    await services.api.GET("/api/v1/members");

    expect(await screen.findByRole("heading", { name: "Inloggning" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
    expect(services.queryClient.getQueryData(CURRENT_ASSIGNMENT_KEY)).toBeUndefined();
  });

  it("visar inte en Dokumenterare påminnelsen som Admin fick, ens medan Översikt hämtas", async () => {
    setCsrfCookie("csrf-token");
    server.use(
      http.get(ME, () => problem(401, "Inloggning krävs.")),
      http.post(REFRESH, () => problem(401, "Förnyelsen gäller inte längre.")),
      http.post(LOGIN, () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))),
      // Svaret till Dokumenteraren dröjer, så att testet ser vad som visas innan det kommer.
      http.get(CURRENT, async () => {
        await delay("infinite");
        return HttpResponse.json(currentAssignment());
      }),
    );
    const { services } = renderApp("/login");
    // Kvar i cachen från en Admin som använde webbläsaren tidigare.
    services.queryClient.setQueryData(CURRENT_ASSIGNMENT_KEY, currentAssignment({ reminder: true }));

    await userEvent.type(await screen.findByLabelText("Användarnamn"), "dokumenterare");
    await userEvent.type(screen.getByLabelText("Lösenord"), "ett-losenord-12345");
    await userEvent.click(screen.getByRole("button", { name: "Logga in" }));

    expect(await screen.findByRole("heading", { name: "Översikt" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Laddar");
    expect(screen.queryByText(REMINDER_TEXT)).not.toBeInTheDocument();
  });
});
