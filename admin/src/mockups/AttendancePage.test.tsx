import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

async function open() {
  server.use(http.get(endpoint("/api/v1/auth/me"), () => HttpResponse.json(accountInfo({ role: "DOCUMENTER" }))));
  renderApp("/sessions/attendance");
  await screen.findByRole("heading", { level: 1, name: "Registrera närvaro" });
}

const summary = () => within(screen.getByRole("region", { name: "Sammanfattning" }));

describe("Registrera närvaro (skiss)", () => {
  it("börjar med dagens första oregistrerade sammankomst och ingen avbockad", async () => {
    await open();

    expect(screen.getByLabelText("Sammankomst")).toHaveDisplayValue("Läxhjälp");
    expect(summary().getByText("0 av 5 närvarande")).toBeInTheDocument();
    expect(summary().getByText("Räknas inte för bidrag")).toBeInTheDocument();
  });

  it("räknar om sammanfattningen när deltagare bockas av", async () => {
    await open();

    await userEvent.click(screen.getByRole("checkbox", { name: /Sara Exempeldotter/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /Ali Testberg/ }));
    // Lina är 6 år: närvarande, men inte en av de tre som krävs.
    await userEvent.click(screen.getByRole("checkbox", { name: /Lina Testkvist/ }));
    expect(summary().getByText("3 av 5 närvarande")).toBeInTheDocument();
    expect(summary().getByText("Färre än 3 deltagare 7–25 år")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: /Mona Provsson/ }));
    expect(summary().getByText("4 av 5 närvarande")).toBeInTheDocument();
    expect(summary().getByText("Uppfyller villkoren för bidrag")).toBeInTheDocument();
  });

  it("visar åldersgrupp men aldrig exakt ålder eller födelsedatum", async () => {
    await open();

    const list = screen.getByRole("group", { name: "Deltagare (5)" });
    expect(within(list).getAllByText("Ungdom")).toHaveLength(4);
    // Hela texten för en deltagare, så att en siffra i någon form fäller testet.
    expect(screen.getByRole("checkbox", { name: "Sara Exempeldotter Ungdom" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Lina Testkvist Yngre" })).toBeInTheDocument();
  });

  it("markerar och avmarkerar alla", async () => {
    await open();

    await userEvent.click(screen.getByRole("button", { name: "Markera alla" }));
    expect(summary().getByText("5 av 5 närvarande")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Avmarkera alla" }));
    expect(summary().getByText("0 av 5 närvarande")).toBeInTheDocument();
  });

  it("tar hänsyn till tiden och ledaren", async () => {
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Markera alla" }));

    fireEvent.change(screen.getByLabelText("Slut"), { target: { value: "16:59" } });
    expect(summary().getByText("Under 60 minuter")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Slut"), { target: { value: "17:00" } });
    expect(summary().queryByText("Under 60 minuter")).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Ledare"), "Ingen ledare");
    expect(summary().getByText("Ingen ledare angiven")).toBeInTheDocument();
  });

  it("börjar om när en annan sammankomst väljs", async () => {
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Markera alla" }));

    await userEvent.selectOptions(screen.getByLabelText("Sammankomst"), "Arabiska");

    expect(summary().getByText("0 av 4 närvarande")).toBeInTheDocument();
    expect(screen.getByLabelText("Ledare")).toHaveDisplayValue("Cemal Provsson");
    // Den som använder tangentbord ska vara kvar i rullistan, inte börja om överst på sidan.
    expect(screen.getByLabelText("Sammankomst")).toHaveFocus();
  });

  it("säger att inget sparades", async () => {
    await open();

    await userEvent.click(screen.getByRole("button", { name: "Spara närvaro" }));

    expect(screen.getByRole("status")).toHaveTextContent("Det här är en skiss. Inget sparades.");
  });
});
