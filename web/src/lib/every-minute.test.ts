import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { everyMinute } from "./every-minute";

// Vitest kör i Node utan webbläsare, så document och window ersätts med enkla händelsemål.
describe("everyMinute", () => {
  const newPage = () => Object.assign(new EventTarget(), { visibilityState: "visible" });
  let page = newPage();
  const update = vi.fn<() => void>();

  beforeEach(() => {
    page = newPage();
    vi.useFakeTimers({ now: new Date("2026-12-21T13:11:30+01:00") });
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", new EventTarget());
    update.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("kör direkt och sedan när en ny minut börjar, inte 60 sekunder efter att sidan öppnades", () => {
    everyMinute(update);
    expect(update).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(29_999);
    expect(update).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(update).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(60_000);
    expect(update).toHaveBeenCalledTimes(3);
  });

  it("kör när fliken visas igen, men inte när den döljs", () => {
    everyMinute(update);
    page.visibilityState = "hidden";
    page.dispatchEvent(new Event("visibilitychange"));
    expect(update).toHaveBeenCalledTimes(1);
    page.visibilityState = "visible";
    page.dispatchEvent(new Event("visibilitychange"));
    expect(update).toHaveBeenCalledTimes(2);
  });
});
