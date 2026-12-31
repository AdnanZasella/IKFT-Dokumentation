import { describe, expect, it } from "vitest";

import { readingMinutes } from "./reading-time";

const words = (count: number) => Array.from({ length: count }, () => "ord").join(" ");

describe("readingMinutes", () => {
  it("avrundar uppåt: 200 ord är en minut och 201 ord är två", () => {
    expect(readingMinutes({ lead: words(200), body: [] })).toBe(1);
    expect(readingMinutes({ lead: words(201), body: [] })).toBe(2);
  });

  it("är minst en minut, även för en tom text", () => {
    expect(readingMinutes({ lead: "", body: [] })).toBe(1);
  });

  it("räknar ord i alla sorters block", () => {
    const body = [
      { type: "heading", text: words(50) },
      { type: "text", text: words(50) },
      { type: "quote", text: words(50), source: "" },
      { type: "list", items: [words(25), words(24)] },
      { type: "image", motif: "book", caption: "ord" },
    ] as const;
    expect(readingMinutes({ lead: "", body })).toBe(1);
    expect(readingMinutes({ lead: "ord", body })).toBe(2);
  });
});
