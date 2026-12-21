import { describe, expect, it } from "vitest";

import { formatDate } from "./formatDate";

describe("formatDate", () => {
  it("skriver datumet på svenska", () => {
    expect(formatDate("2026-06-15")).toBe("15 juni 2026");
  });

  it("skriver datumet på arabiska med västerländska siffror", () => {
    expect(formatDate("2026-12-31", "ar")).toBe("31 ديسمبر 2026");
  });

  it("flyttar inte datumet vid årsskiftet, oavsett tidszon", () => {
    // Testerna körs i en zon efter UTC (vite.config.ts). Där ger den naiva tolkningen fel dag, så testet visar något.
    expect(new Date("2026-12-31").getDate()).toBe(30);
    expect(formatDate("2026-12-31")).toBe("31 december 2026");
    expect(formatDate("2027-01-01")).toBe("1 januari 2027");
  });

  it("visar värdet som det är om det inte är ett datum", () => {
    expect(formatDate("okänt")).toBe("okänt");
  });

  it("visar värdet som det är om datumet inte finns, i stället för att räkna om det", () => {
    expect(formatDate("2026-02-30")).toBe("2026-02-30");
    expect(formatDate("2026-13-01")).toBe("2026-13-01");
    expect(formatDate("2028-02-29")).toBe("29 februari 2028");
  });
});
