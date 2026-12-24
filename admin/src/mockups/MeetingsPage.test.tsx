import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { Role } from "../app/navigation";
import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

function open(path: string, role: Role = "DOCUMENTER") {
  server.use(http.get(endpoint("/api/v1/auth/me"), () => HttpResponse.json(accountInfo({ role }))));
  return renderApp(path);
}

const meetings = () => screen.getAllByRole("rowheader").map((cell) => cell.textContent);

describe("Möten (skiss)", () => {
  it.each(["ADMIN", "DOCUMENTER"] as const)("visar mötena med det senaste först för %s", async (role) => {
    open("/meetings", role);

    expect(await screen.findByRole("heading", { level: 1, name: "Möten" })).toBeInTheDocument();
    expect(screen.getByText("Skiss, Fas 3: sidan är inte byggd än.")).toBeInTheDocument();
    expect(meetings()).toEqual(["9 december 2026", "14 oktober 2026", "15 mars 2026"]);
  });

  it("filtrerar på typ av möte", async () => {
    open("/meetings");

    await userEvent.selectOptions(await screen.findByLabelText("Typ av möte"), "Årsmöte");
    expect(meetings()).toEqual(["15 mars 2026"]);

    await userEvent.selectOptions(screen.getByLabelText("Typ av möte"), "Medlemsmöte");
    expect(screen.getByText("Inga möten matchar.")).toBeInTheDocument();
  });

  it("öppnar protokollet med närvarande, beslut och bilagor", async () => {
    open("/meetings");

    await userEvent.click(await screen.findByRole("link", { name: "9 december 2026" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Styrelsemöte" })).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Närvarande (4)" })).getAllByRole("listitem")).toHaveLength(4);
    expect(within(screen.getByRole("region", { name: "Beslut" })).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("dagordning-exempel.pdf")).toBeInTheDocument();
    expect(screen.getByText("Ej justerat")).toBeInTheDocument();
  });

  it("säger att inget sparades när man försöker ändra protokollet", async () => {
    open("/meetings/styrelsemote-2026-12-09");

    await userEvent.click(await screen.findByRole("button", { name: "Redigera protokollet" }));

    expect(screen.getByRole("status")).toHaveTextContent("Det här är en skiss. Inget sparades.");
  });

  it("säger till när mötet inte finns", async () => {
    open("/meetings/finns-inte");

    expect(await screen.findByText("Mötet finns inte.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Till mötena" })).toHaveAttribute("href", "/meetings");
  });
});
