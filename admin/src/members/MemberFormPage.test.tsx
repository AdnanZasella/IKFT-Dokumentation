import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, endpoint, memberDetails, problem, setCsrfCookie } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";
import type { MemberRequest } from "./memberApi";

const ME = endpoint("/api/v1/auth/me");
const MEMBERS = endpoint("/api/v1/members");
const MEMBER = endpoint("/api/v1/members/{id}");
const AUDIT = endpoint("/api/v1/audit-log");

function asAdmin() {
  setCsrfCookie("csrf-token");
  server.use(
    http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN" }))),
    http.get(AUDIT, () => HttpResponse.json([])),
  );
}

async function fillRequired() {
  await userEvent.type(await screen.findByLabelText("Förnamn"), "Yusuf");
  await userEvent.type(screen.getByLabelText("Efternamn"), "Exempelzade");
  await userEvent.type(screen.getByLabelText("Födelsedatum"), "2010-05-01");
  await userEvent.type(screen.getByLabelText("Hemkommun"), "Trollhättan");
}

describe("lägga till en medlem", () => {
  it("skickar uppgifterna, utan tomma frivilliga fält, och öppnar medlemmens sida", async () => {
    asAdmin();
    let skickat: MemberRequest | undefined;
    const ny = memberDetails({ id: "55555555-5555-5555-5555-555555555555", firstName: "Yusuf", lastName: "Exempelzade" });
    server.use(
      http.post(MEMBERS, async ({ request }) => {
        skickat = (await request.json()) as MemberRequest;
        return HttpResponse.json(ny, { status: 201 });
      }),
      http.get(MEMBER, () => HttpResponse.json(ny)),
    );
    const { router } = renderApp("/members/new");

    await fillRequired();
    await userEvent.click(screen.getByLabelText("Vårdnadshavare har samtyckt"));
    await userEvent.click(screen.getByRole("button", { name: "Spara" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Yusuf Exempelzade" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`/members/${ny.id}`);
    expect(skickat).toEqual({
      firstName: "Yusuf",
      lastName: "Exempelzade",
      birthDate: "2010-05-01",
      homeMunicipality: "Trollhättan",
      guardianConsent: true,
    });
  });

  it("skickar inget när obligatoriska fält är tomma", async () => {
    asAdmin();
    let anrop = 0;
    server.use(
      http.post(MEMBERS, () => {
        anrop++;
        return HttpResponse.json(memberDetails(), { status: 201 });
      }),
    );
    renderApp("/members/new");

    await userEvent.click(await screen.findByRole("button", { name: "Spara" }));

    expect(await screen.findAllByText("Fyll i fältet.")).toHaveLength(4);
    expect(anrop).toBe(0);
  });

  it("visar backendens fel vid fältet", async () => {
    asAdmin();
    server.use(
      http.post(MEMBERS, () =>
        problem(400, "Begäran innehåller ogiltiga fält.", {
          errors: [{ field: "birthDate", message: "Födelsedatumet kan inte ligga i framtiden." }],
        }),
      ),
    );
    renderApp("/members/new");

    await fillRequired();
    await userEvent.click(screen.getByRole("button", { name: "Spara" }));

    expect(await screen.findByText("Födelsedatumet kan inte ligga i framtiden.")).toBeInTheDocument();
    expect(screen.getByLabelText("Födelsedatum")).toHaveAttribute("aria-invalid", "true");
  });
});

describe("redigera en medlem", () => {
  it("fyller i nuvarande uppgifter och behåller status", async () => {
    asAdmin();
    const inaktiv = memberDetails({ status: "INACTIVE", address: "Exempelgatan 1" });
    let skickat: MemberRequest | undefined;
    server.use(
      http.get(MEMBER, () => HttpResponse.json(inaktiv)),
      http.put(MEMBER, async ({ request }) => {
        skickat = (await request.json()) as MemberRequest;
        return HttpResponse.json({ ...inaktiv, ...skickat });
      }),
    );
    renderApp(`/members/${inaktiv.id}/edit`);

    const hemkommun = await screen.findByLabelText("Hemkommun");
    expect(screen.getByRole("heading", { name: "Redigera Berit Exempelsson" })).toBeInTheDocument();
    expect(screen.getByLabelText("Adress (frivilligt)")).toHaveValue("Exempelgatan 1");
    await userEvent.clear(hemkommun);
    await userEvent.type(hemkommun, "Vänersborg");
    await userEvent.click(screen.getByRole("button", { name: "Spara" }));

    await screen.findByRole("heading", { level: 1, name: "Berit Exempelsson" });
    expect(skickat).toMatchObject({ homeMunicipality: "Vänersborg", status: "INACTIVE", address: "Exempelgatan 1" });
  });
});
