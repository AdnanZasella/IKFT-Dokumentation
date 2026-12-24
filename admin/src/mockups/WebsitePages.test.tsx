import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { Role } from "../app/navigation";
import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

function open(path: string, role: Role = "ADMIN") {
  server.use(http.get(endpoint("/api/v1/auth/me"), () => HttpResponse.json(accountInfo({ role }))));
  return renderApp(path);
}

describe("Hemsidan: bönetider (skiss)", () => {
  it("visar vilka rader som är fel och stoppar importen", async () => {
    open("/website");
    expect(await screen.findByRole("heading", { level: 1, name: "Bönetider på hemsidan" })).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Visa exempelfil med fel" }));

    const table = within(screen.getByRole("table"));
    expect(table.getByText("Tiderna är i fel ordning")).toBeInTheDocument();
    expect(table.getByText("Tiden finns inte")).toBeInTheDocument();
    expect(table.getByText("Dagen finns redan i filen")).toBeInTheDocument();
    expect(screen.getByText("Dagar som saknas: 5 januari 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bekräfta importen" })).toBeDisabled();
  });

  it("går att bekräfta när filen är rätt, men sparar inget", async () => {
    open("/website");
    await userEvent.click(await screen.findByRole("button", { name: "Visa exempelfil utan fel" }));

    expect(screen.getByText("Filen är rätt: 5 dagar.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Bekräfta importen" }));

    expect(screen.getByRole("status")).toHaveTextContent("Det här är en skiss. Inget sparades.");
  });

  it.each(["/website", "/website/articles"])("%s är bara för Admin", async (path) => {
    open(path, "DOCUMENTER");

    expect(await screen.findByRole("heading", { name: "Ingen behörighet" })).toBeInTheDocument();
  });
});

describe("Hemsidan: artiklar (skiss)", () => {
  it("nås från bönetiderna", async () => {
    open("/website");
    const tabs = within(await screen.findByRole("navigation", { name: "Hemsidans delar" }));

    await userEvent.click(tabs.getByRole("link", { name: "Artiklar" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Artiklar" })).toBeInTheDocument();
    expect(screen.getByText("Skiss, Fas 5: sidan är inte byggd än.")).toBeInTheDocument();
  });

  it("publicerar och avpublicerar en artikel", async () => {
    open("/website/articles");
    const row = within(await screen.findByRole("row", { name: /^Läxhjälpen söker ledare/ }));
    expect(row.getByText("Utkast")).toBeInTheDocument();

    await userEvent.click(row.getByRole("button", { name: "Publicera Läxhjälpen söker ledare" }));
    expect(row.getByText("Publicerad")).toBeInTheDocument();

    await userEvent.click(row.getByRole("button", { name: "Avpublicera Läxhjälpen söker ledare" }));
    expect(row.getByText("Avpublicerad")).toBeInTheDocument();
  });

  it("förhandsgranskar en arabisk artikel med rätt språk och skrivriktning", async () => {
    open("/website/articles");

    await userEvent.click(await screen.findByRole("button", { name: "Förhandsgranska أهمية طلب العلم" }));

    const preview = within(screen.getByRole("region", { name: "Förhandsgranskning" })).getByRole("article");
    expect(preview).toHaveAttribute("lang", "ar");
    expect(preview).toHaveAttribute("dir", "rtl");
    expect(within(preview).getByRole("heading", { name: "أهمية طلب العلم" })).toBeInTheDocument();
  });
});
