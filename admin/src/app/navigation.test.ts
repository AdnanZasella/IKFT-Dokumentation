import { describe, expect, it } from "vitest";

import { NAV_ITEMS, navItemsFor, type NavItem, roleLabel } from "./navigation";

// Påhittade sektioner, eftersom bara Översikt är byggd än. Så prövas filtreringen per roll redan nu.
const ITEMS: NavItem[] = [
  { to: "/", label: "Översikt", icon: "home", roles: ["ADMIN", "DOCUMENTER"] },
  { to: "/bara-admin", label: "Bara Admin", icon: "home", roles: ["ADMIN"] },
  { to: "/bara-dokumenterare", label: "Bara Dokumenterare", icon: "home", roles: ["DOCUMENTER"] },
];

describe("navItemsFor", () => {
  it("visar Admin det Admin får använda, i samma ordning", () => {
    expect(navItemsFor("ADMIN", ITEMS).map((item) => item.label)).toEqual(["Översikt", "Bara Admin"]);
  });

  it("döljer det som bara är för Admin för en Dokumenterare", () => {
    expect(navItemsFor("DOCUMENTER", ITEMS).map((item) => item.label)).toEqual(["Översikt", "Bara Dokumenterare"]);
  });

  it("visar Översikt för båda rollerna", () => {
    expect(navItemsFor("ADMIN").map((item) => item.to)).toContain("/");
    expect(navItemsFor("DOCUMENTER").map((item) => item.to)).toContain("/");
    expect(NAV_ITEMS[0]?.label).toBe("Översikt");
  });
});

describe("roleLabel", () => {
  it("ger rollens namn på svenska", () => {
    expect(roleLabel("ADMIN")).toBe("Admin");
    expect(roleLabel("DOCUMENTER")).toBe("Dokumenterare");
  });
});
