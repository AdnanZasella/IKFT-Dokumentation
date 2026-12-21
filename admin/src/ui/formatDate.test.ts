import { describe, expect, it } from "vitest";

import { formatDate } from "./formatDate";

describe("formatDate", () => {
  it("skriver datumet på svenska", () => {
    expect(formatDate("2026-06-15")).toBe("15 juni 2026");
  });

  it("flyttar inte datumet vid årsskiftet, oavsett tidszon", () => {
    expect(formatDate("2026-12-31")).toBe("31 december 2026");
    expect(formatDate("2027-01-01")).toBe("1 januari 2027");
  });

  it("visar värdet som det är om det inte är ett datum", () => {
    expect(formatDate("okänt")).toBe("okänt");
  });
});
