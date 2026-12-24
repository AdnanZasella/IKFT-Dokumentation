import { describe, expect, it } from "vitest";

import { NAV_ITEMS, navItemsFor, type NavItem, roleLabel } from "./navigation";

// Påhittade sektioner, eftersom bara Översikt är byggd än. Så prövas filtreringen per roll redan nu.
const ITEMS: NavItem[] = [
  { to: "/", labelKey: "nav.overview", icon: "home", roles: ["ADMIN", "DOCUMENTER"] },
  { to: "/bara-admin", labelKey: "nav.auditLog", icon: "home", roles: ["ADMIN"] },
  { to: "/bara-dokumenterare", labelKey: "nav.documenters", icon: "home", roles: ["DOCUMENTER"] },
];

describe("navItemsFor", () => {
  it("visar Admin det Admin får använda, i samma ordning", () => {
    expect(navItemsFor("ADMIN", ITEMS).map((item) => item.to)).toEqual(["/", "/bara-admin"]);
  });

  it("döljer det som bara är för Admin för en Dokumenterare", () => {
    expect(navItemsFor("DOCUMENTER", ITEMS).map((item) => item.to)).toEqual(["/", "/bara-dokumenterare"]);
  });

  it("visar Översikt för båda rollerna", () => {
    expect(navItemsFor("ADMIN").map((item) => item.to)).toContain("/");
    expect(navItemsFor("DOCUMENTER").map((item) => item.to)).toContain("/");
    expect(NAV_ITEMS[0]?.labelKey).toBe("nav.overview");
  });

  it("visar Admin alla skisser, men Dokumenterare bara Sammankomster och Möten", () => {
    const mockups = (role: "ADMIN" | "DOCUMENTER") =>
      navItemsFor(role)
        .filter((item) => item.phase)
        .map((item) => item.to);
    expect(mockups("ADMIN")).toEqual(["/sessions", "/meetings", "/groups", "/website", "/reports"]);
    expect(mockups("DOCUMENTER")).toEqual(["/sessions", "/meetings"]);
  });
});

describe("roleLabel", () => {
  it("ger rollens namn på svenska", () => {
    expect(roleLabel("ADMIN")).toBe("Admin");
    expect(roleLabel("DOCUMENTER")).toBe("Dokumenterare");
  });

  it("ger rollens namn på arabiska", () => {
    expect(roleLabel("ADMIN", "ar")).toBe("المسؤول");
    expect(roleLabel("DOCUMENTER", "ar")).toBe("موثّق");
  });
});
