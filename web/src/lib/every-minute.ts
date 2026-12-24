/**
 * Kör `update` direkt och sedan vid varje minutskifte, så att nästa bön byts när bönens minut börjar och inte upp till
 * en minut senare. Webbläsaren pausar timers i en flik som inte syns, så `update` körs också när fliken visas igen och
 * när sidan hämtas ur webbläsarens cache med bakåtknappen.
 */
export function everyMinute(update: () => void): void {
  const tick = () => {
    update();
    setTimeout(tick, 60_000 - (Date.now() % 60_000));
  };
  tick();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      update();
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      update();
    }
  });
}
