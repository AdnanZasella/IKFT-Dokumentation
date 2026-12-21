import { describe, expect, it } from "vitest";

import type { Failure } from "../api/errors";
import { ar } from "./ar";
import { directionOf, failureText, formatWaitRelative, translate } from "./language";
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

describe("translate", () => {
  it("fyller i platshållare", () => {
    expect(translate("sv", "overview.welcomeName", { name: "Berit" })).toBe("Välkommen tillbaka, Berit");
    expect(translate("ar", "overview.welcomeName", { name: "بريت" })).toBe("أهلاً بعودتك يا بريت");
  });

  it("lämnar en platshållare som saknar värde orörd, så att felet syns", () => {
    expect(translate("sv", "overview.welcomeName")).toBe("Välkommen tillbaka, {name}");
  });
});

describe("directionOf", () => {
  it("ger höger-till-vänster bara för arabiska", () => {
    expect(directionOf("ar")).toBe("rtl");
    expect(directionOf("sv")).toBe("ltr");
  });
});

describe("formatWaitRelative", () => {
  it("skriver väntetiden på båda språken, med västerländska siffror", () => {
    expect(formatWaitRelative(900, "sv")).toBe("om 15 minuter");
    expect(formatWaitRelative(900, "ar")).toContain("15");
    expect(formatWaitRelative(900, "ar")).toMatch(/دقيقة/);
  });
});

function failure(reason: Failure["reason"], message = "Svensk text från backenden."): Failure {
  return { message, fields: {}, reason };
}

describe("failureText", () => {
  it("visar backendens svenska text på svenska", () => {
    expect(failureText(failure({ kind: "unauthorized" }), "sv")).toBe("Svensk text från backenden.");
    expect(failureText(failure({ kind: "request", hasDetail: true }), "sv")).toBe("Svensk text från backenden.");
  });

  it("har egna arabiska texter för nätverksfel, serverfel, spärr och inloggning", () => {
    expect(failureText(failure({ kind: "network" }), "ar")).toBe(ar["error.network"]);
    expect(failureText(failure({ kind: "server" }), "ar")).toBe(ar["error.server"]);
    expect(failureText(failure({ kind: "rateLimited" }), "ar")).toBe(ar["error.rateLimited"]);
    expect(failureText(failure({ kind: "unauthorized" }), "ar")).toBe(ar["error.unauthorized"]);
  });

  it("anger spärrens längd på arabiska", () => {
    const text = failureText(failure({ kind: "rateLimited", waitSeconds: 900 }), "ar");

    expect(text).toContain("محاولات فاشلة كثيرة");
    expect(text).toContain("15");
  });

  it("visar backendens svenska text på arabiska när det inte finns någon egen text", () => {
    expect(failureText(failure({ kind: "request", hasDetail: true }), "ar")).toBe("Svensk text från backenden.");
    expect(failureText(failure({ kind: "request", hasDetail: false }), "ar")).toBe(ar["error.fallback"]);
  });
});
