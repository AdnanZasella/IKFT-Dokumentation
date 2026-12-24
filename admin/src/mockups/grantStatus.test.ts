import { describe, expect, it } from "vitest";

import { ageOn, type GrantInput, type GrantRules, grantReasons } from "./grantStatus";

const RULES: GrantRules = {
  minAge: 7,
  maxAge: 25,
  minParticipants: 3,
  minMinutes: 60,
  categories: ["CHILDREN_YOUTH", "EDUCATION"],
};

/** En sammankomst som precis uppfyller alla villkor. */
const session = (overrides: Partial<GrantInput> = {}): GrantInput => ({
  start: "17:00",
  end: "18:00",
  leader: "Leila Provkvist",
  category: "CHILDREN_YOUTH",
  studyAssociation: false,
  ages: [10, 15, 20],
  ...overrides,
});

describe("grantReasons", () => {
  it("ger inga skäl när alla villkor är uppfyllda", () => {
    expect(grantReasons(session(), RULES)).toEqual([]);
  });

  it("kräver minst 60 minuter: 59 räcker inte", () => {
    expect(grantReasons(session({ end: "17:59" }), RULES)).toEqual(["TOO_SHORT"]);
    expect(grantReasons(session({ end: "18:00" }), RULES)).toEqual([]);
    expect(grantReasons(session({ end: null }), RULES)).toEqual(["TOO_SHORT"]);
    // En tom starttid är inte midnatt.
    expect(grantReasons(session({ start: "" }), RULES)).toEqual(["TOO_SHORT"]);
  });

  it("kräver minst 3 deltagare: 2 räcker inte", () => {
    expect(grantReasons(session({ ages: [10, 15] }), RULES)).toEqual(["TOO_FEW"]);
  });

  it("räknar bara deltagare som är 7–25 år", () => {
    expect(grantReasons(session({ ages: [7, 25, 10] }), RULES)).toEqual([]);
    expect(grantReasons(session({ ages: [6, 25, 10] }), RULES)).toEqual(["TOO_FEW"]);
    expect(grantReasons(session({ ages: [7, 26, 10] }), RULES)).toEqual(["TOO_FEW"]);
  });

  it("kräver ledare, en kategori som räknas och att verksamheten inte går via ett studieförbund", () => {
    expect(grantReasons(session({ leader: null }), RULES)).toEqual(["NO_LEADER"]);
    expect(grantReasons(session({ category: "RELIGIOUS" }), RULES)).toEqual(["CATEGORY"]);
    expect(grantReasons(session({ studyAssociation: true }), RULES)).toEqual(["STUDY_ASSOCIATION"]);
  });

  it("ger alla skäl på en gång", () => {
    const reasons = grantReasons(session({ end: "17:30", ages: [], leader: null }), RULES);
    expect(reasons).toEqual(["TOO_SHORT", "TOO_FEW", "NO_LEADER"]);
  });

  it("följer gränserna den får, så att de går att ändra", () => {
    expect(grantReasons(session({ end: "17:45" }), { ...RULES, minMinutes: 45 })).toEqual([]);
  });
});

describe("ageOn", () => {
  it("räknar åldern på sammankomstens dag, inte i dag", () => {
    expect(ageOn("2019-12-21", "2026-12-20")).toBe(6);
    expect(ageOn("2019-12-21", "2026-12-21")).toBe(7);
  });
});
