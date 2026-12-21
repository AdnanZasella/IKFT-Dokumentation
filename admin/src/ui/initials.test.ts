import { describe, expect, it } from "vitest";

import { initials } from "./initials";

describe("initials", () => {
  it("tar första bokstaven i första och sista ordet", () => {
    expect(initials("Berit Anna Exempelsson")).toBe("BE");
  });

  it("ger en bokstav för ett ord och versaler för gemener", () => {
    expect(initials("åsa")).toBe("Å");
  });

  it("ger en tom sträng när namnet saknas", () => {
    expect(initials(null)).toBe("");
    expect(initials("   ")).toBe("");
  });

  it("fungerar med arabiska namn", () => {
    expect(initials("جمال بروفسون")).toBe("جب");
  });
});
