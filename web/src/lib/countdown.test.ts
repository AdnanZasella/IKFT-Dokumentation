import { describe, expect, it } from "vitest";

import { formatCountdown } from "./countdown";

describe("formatCountdown", () => {
  it("skriver timmar och minuter på svenska, som i designförslaget", () => {
    expect(formatCountdown(72, "sv")).toBe("om 1 tim 12 min");
    expect(formatCountdown(45, "sv")).toBe("om 45 min");
    expect(formatCountdown(120, "sv")).toBe("om 2 tim");
    expect(formatCountdown(0, "sv")).toBe("om 0 min");
  });

  it("skriver timmar och minuter på arabiska, som i designförslaget", () => {
    expect(formatCountdown(72, "ar")).toBe("بعد ساعة و12 دقيقة");
  });

  it("böjer de arabiska orden efter talet: 1, 2, 3–10 och 11 och uppåt", () => {
    expect(formatCountdown(1, "ar")).toBe("بعد دقيقة");
    expect(formatCountdown(2, "ar")).toBe("بعد دقيقتين");
    expect(formatCountdown(10, "ar")).toBe("بعد 10 دقائق");
    expect(formatCountdown(11, "ar")).toBe("بعد 11 دقيقة");
    expect(formatCountdown(120, "ar")).toBe("بعد ساعتين");
    expect(formatCountdown(3 * 60 + 2, "ar")).toBe("بعد 3 ساعات ودقيقتين");
    expect(formatCountdown(11 * 60 + 30, "ar")).toBe("بعد 11 ساعة و30 دقيقة");
  });
});
