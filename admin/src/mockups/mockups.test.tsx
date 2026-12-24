import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";

import { accountInfo, endpoint } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";
import { ageGroupOn } from "./data";

describe("alla skisser", () => {
  afterEach(() => server.events.removeAllListeners());

  // Ett omockat anrop fäller inte testet av sig självt om sidan fångar felet. Därför räknas anropen här.
  it.each([
    "/sessions",
    "/sessions/attendance",
    "/meetings",
    "/meetings/styrelsemote-2026-12-09",
    "/groups",
    "/website",
    "/website/articles",
    "/reports",
  ])("%s är märkt som skiss och anropar bara inloggningen", async (path) => {
    const requests: string[] = [];
    server.events.on("request:start", ({ request }) => {
      requests.push(new URL(request.url).pathname);
    });
    server.use(http.get(endpoint("/api/v1/auth/me"), () => HttpResponse.json(accountInfo({ role: "ADMIN" }))));

    renderApp(path);

    expect(await screen.findByText(/^Skiss, Fas \d: sidan är inte byggd än\.$/)).toBeInTheDocument();
    expect(requests).toEqual(["/api/v1/auth/me"]);
  });
});

describe("ageGroupOn", () => {
  it("följer bidragets åldersgränser: 7 och 25 år är Ungdom", () => {
    const day = "2026-12-21";
    expect(ageGroupOn("2020-12-21", day)).toBe("YOUNGER");
    expect(ageGroupOn("2019-12-21", day)).toBe("YOUTH");
    expect(ageGroupOn("2001-12-21", day)).toBe("YOUTH");
    expect(ageGroupOn("2000-12-21", day)).toBe("OLDER");
  });
});
