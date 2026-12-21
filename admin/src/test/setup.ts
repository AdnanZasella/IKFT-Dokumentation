import "@testing-library/jest-dom/vitest";

import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { clearCsrfCookie } from "./mocks";
import { server } from "./server";

// findBy... och waitFor väntar som standard högst 1 sekund. På en belastad dator (Docker, E2E-backenden) räcker det
// inte för sidor som väntar på två svar i rad, och testerna fallerade ibland. De går vidare så fort elementet finns, så
// en längre gräns gör bara att ett riktigt fel tar längre tid att rapportera.
configure({ asyncUtilTimeout: 3000 });

// Ett anrop som ingen har tänkt på ska fälla testet, inte gå ut på nätet.
beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  clearCsrfCookie();
  // Ett test som byter till arabiska ska inte påverka nästa.
  window.localStorage.clear();
  document.documentElement.lang = "sv";
  document.documentElement.dir = "ltr";
});

afterAll(() => {
  server.close();
});
