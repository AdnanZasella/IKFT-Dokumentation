import { describe, expect, it } from "vitest";

import { ar } from "./ar";
import { directionOf, languageFrom, localizedPath, otherLanguage, switchLanguagePath, t } from "./index";
import { type MessageKey, sv } from "./sv";

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe("översättningsfilerna", () => {
  // Typkontrollen ser att nycklarna är desamma, men inte vad som står i texterna.
  it("har en arabisk text för varje nyckel, med samma platshållare som den svenska", () => {
    for (const key of Object.keys(sv) as MessageKey[]) {
      expect(ar[key].trim(), key).not.toBe("");
      expect(placeholders(ar[key]), key).toEqual(placeholders(sv[key]));
    }
  });
});

describe("t", () => {
  it("ger texten på valt språk", () => {
    expect(t("sv", "nav.prayerTimes")).toBe("Bönetider");
    expect(t("ar", "nav.prayerTimes")).toBe("مواقيت الصلاة");
  });

  it("fyller i platshållaren, och lämnar den synlig när värdet saknas", () => {
    expect(t("sv", "prayerTimes.caption", { month: "december 2026" })).toBe("Bönetider i december 2026");
    expect(t("sv", "prayerTimes.caption")).toBe("Bönetider i {month}");
  });
});

describe("directionOf och otherLanguage", () => {
  it("ger höger-till-vänster bara för arabiska", () => {
    expect(directionOf("ar")).toBe("rtl");
    expect(directionOf("sv")).toBe("ltr");
  });

  it("ger det andra språket", () => {
    expect(otherLanguage("sv")).toBe("ar");
    expect(otherLanguage("ar")).toBe("sv");
  });
});

describe("languageFrom", () => {
  it("godtar bara hemsidans språk", () => {
    expect(languageFrom("ar")).toBe("ar");
    expect(() => languageFrom("en")).toThrow("Okänt språk");
    expect(() => languageFrom(undefined)).toThrow("Okänt språk");
  });
});

describe("localizedPath", () => {
  it("lägger språket först och slutar med /", () => {
    expect(localizedPath("sv")).toBe("/sv/");
    expect(localizedPath("ar", "/bonetider/")).toBe("/ar/bonetider/");
    expect(localizedPath("ar", "bonetider/2026-12")).toBe("/ar/bonetider/2026-12/");
  });
});

describe("switchLanguagePath", () => {
  it("behåller sidan och byter bara språket", () => {
    expect(switchLanguagePath("/sv/", "ar")).toBe("/ar/");
    expect(switchLanguagePath("/sv/bonetider/2026-12/", "ar")).toBe("/ar/bonetider/2026-12/");
    expect(switchLanguagePath("/ar/verksamhet/", "sv")).toBe("/sv/verksamhet/");
  });

  it("leder till startsidan när adressen saknar språk", () => {
    expect(switchLanguagePath("/", "ar")).toBe("/ar/");
    expect(switchLanguagePath("/okand/sida/", "sv")).toBe("/sv/");
  });
});
